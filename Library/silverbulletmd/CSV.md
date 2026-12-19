---
name: Library/silverbulletmd/CSV
tags: meta/library
description: Index the rows of CSV files as objects of a tag, typed by its schema or by their content.
---
Turns the rows of CSV files into objects of a tag, so they show up in queries, charts and widgets next to the tag's other objects. Files are only read when a tag claims them, and the parsing code only loads once one does.

# Index a CSV file
Give a tag a `csv` field in `tag.define`, in `Library/Config` or any other `space-lua` block. Each row of a claimed file becomes an object with the tag, so it shows up in `index.tag("expense")`:

```lua
tag.define {
  name = "expense",
  csv = { files = {"Data/Bank/*.csv"} },
  schema = {
    type = "object",
    properties = {
      date = schema.date(),
      amount = schema.number(),
    },
  },
}
```

Files already in the space get indexed once the declaration loads, and new and changed files as they come in.

* `files` is a path or glob, or a list of them: `*` matches within a folder, `**` across folders (`Data/**/*.csv` includes files directly in `Data`).
* `delimiter` sets the field separator, one character (default `,`), for example `";"` for many European exports or `"\t"` for tab-separated files.
* The first row names the attributes, cleaned like Markdown table headers (`Amount (EUR)` becomes `amount_eur_`). Each row also gets `file` (the CSV's path) and `row` (its number, from 1).
* A schema is optional. Where the tag's schema declares a property as `number`, `integer` or `boolean`, that column is converted; a cell that doesn't convert stays a string, and with `mustValidate` such a row is left out of the index (the reason goes to the log). A property the schema declares as anything else stays a string.
* Columns no schema declares get their type from their content: numbers if every non-empty cell is a plain decimal number (`12`, `-3.5`, `1e3`), booleans if every one is `true` or `false` (any case), text otherwise. Numbers with a leading zero (`01234`) keep a column text, so IDs and zip codes survive; declare a property in the schema to override what's inferred.
* Empty cells are left out.
* `validate`, `mustValidate` and `transform` apply to rows like to any object.
* Rows update when the file changes and disappear when it's deleted. Changing which tags claim a file, its delimiter, or a claiming tag's schema or `mustValidate` reindexes the affected files when scripts next load. A `validate` or `transform` function isn't tracked: after changing one, run ${widgets.commandButton("CSV: Reindex")}.
* Each indexed file also gets one `csv-file` object (`file`, `rows`, and `claim`, what the rows were indexed under), so `index.tag("csv-file")` lists the indexed CSVs.
* Rows are read-only: `object.update` and friends don't write back to CSV files.

# API

## csv.parse(text, options)
Parses CSV `text` into a list of records, each a list of field strings. Follows RFC 4180: fields may be quoted with `"`, quoted fields can hold delimiters and line breaks, and `""` inside a quoted field is a literal `"`. A leading byte order mark is ignored, line endings may be `\r\n` or `\n`, and blank lines are skipped. An unterminated quote takes the rest of the text.

`options` is optional:
* `delimiter` (string): the field separator, one character. Defaults to `,`.

```lua
csv.parse("name,age\nAda,36\n")
-- {{"name", "age"}, {"Ada", "36"}}
```

## csv.reindex()
Reindexes every CSV file in the space and returns how many there were. The `CSV: Reindex` command calls it.

## csv.reconcile()
Reindexes only the CSV files whose claim changed since they were indexed (newly claimed, claimed differently, or no longer claimed) and returns how many there were. It runs on its own whenever scripts load into a complete index (the `index:scriptsLoaded` event), in whichever client keeps that index.

# Implementation
Indexing: listeners for CSV files and for scripts loading, and the reindex command. These run at boot, but only call into the parsing code below once a tag declares CSV files.

```space-lua
-- Whether any tag declares CSV files: until one does, the CSV API never loads
local function anyCsvDeclarations()
  for _, def in pairs(config.get("tags", {}) or {}) do
    if type(def) == "table" and type(def.csv) == "table" then
      return true
    end
  end
  return false
end

event.listen {
  name = "document:index",
  run = function(e)
    local path = e.data
    if type(path) == "string"
        and string.lower(string.sub(path, -4)) == ".csv"
        and anyCsvDeclarations() then
      csv.indexFile(path)
    end
  end
}

-- A changed declaration changes the rows of files that did not change
-- themselves; the last declaration going away leaves csv-file objects behind
event.listen {
  name = "index:scriptsLoaded",
  run = function()
    if anyCsvDeclarations()
        or #query[[from o = index.tag("csv-file") limit 1]] > 0 then
      csv.reconcile()
    end
  end
}

command.define {
  name = "CSV: Reindex",
  run = function()
    local count = csv.reindex()
    editor.flashNotification("Reindexed " .. count .. " CSV files")
  end
}
```

Parsing and row building, loaded on first use (from SilverBullet 3.1 onwards):

```space-lua
-- lazy: true
csv = csv or {}

local BOM = "\u{FEFF}"

--- Parses CSV text into a list of records, each a list of field strings.
--- @param text string the CSV text
--- @param options table? { delimiter?: string } (default ",")
--- @return table list of records
function csv.parse(text, options)
  local delimiter = (options and options.delimiter) or ","
  -- Anything but one character would never be consumed, and the loop below would not end
  if type(delimiter) ~= "string" or #delimiter ~= 1 then
    error("csv delimiter must be one character, got " .. tostring(delimiter))
  end
  local n = #text
  -- Where the next delimiter, \r and \n are, found with plain searches (a pattern
  -- search copies the whole text on every call) and only looked up again once passed
  local nextDelimiter, nextCR, nextLF = 0, 0, 0
  local function fieldEnd(from)
    if nextDelimiter < from then
      nextDelimiter = string.find(text, delimiter, from, true) or (n + 1)
    end
    if nextCR < from then
      nextCR = string.find(text, "\r", from, true) or (n + 1)
    end
    if nextLF < from then
      nextLF = string.find(text, "\n", from, true) or (n + 1)
    end
    return math.min(nextDelimiter, nextCR, nextLF)
  end
  local pos = 1
  if string.sub(text, 1, #BOM) == BOM then
    pos = #BOM + 1
  end

  local records = {}
  local record = {}
  -- Whether the record so far is one unquoted empty field: a blank line
  local blank = true

  local function finishRecord()
    if not (blank and #record == 1 and record[1] == "") then
      table.insert(records, record)
    end
    record = {}
    blank = true
  end

  while pos <= n do
    local field
    if string.sub(text, pos, pos) == "\"" then
      blank = false
      local parts = {}
      local i = pos + 1
      while true do
        local q = string.find(text, "\"", i, true)
        if not q then
          table.insert(parts, string.sub(text, i))
          pos = n + 1
          break
        end
        table.insert(parts, string.sub(text, i, q - 1))
        if string.sub(text, q + 1, q + 1) == "\"" then
          table.insert(parts, "\"")
          i = q + 2
        else
          pos = q + 1
          break
        end
      end
      -- Anything between the closing quote and the field's end is kept
      local stop = fieldEnd(pos)
      if stop > pos then
        table.insert(parts, string.sub(text, pos, stop - 1))
      end
      pos = stop
      field = table.concat(parts)
    else
      local stop = fieldEnd(pos)
      field = string.sub(text, pos, stop - 1)
      if field ~= "" then
        blank = false
      end
      pos = stop
    end
    table.insert(record, field)

    local c = string.sub(text, pos, pos)
    if c == delimiter then
      blank = false
      pos = pos + 1
      if pos > n then
        -- A trailing delimiter ends with an empty field
        table.insert(record, "")
      end
    else
      if c == "\r" then
        pos = pos + 1
        if string.sub(text, pos, pos) == "\n" then
          pos = pos + 1
        end
      elseif c == "\n" then
        pos = pos + 1
      end
      finishRecord()
    end
  end
  if #record > 0 then
    finishRecord()
  end
  return records
end

--- Turns a file glob into an anchored Lua pattern: `*` matches within one path segment, `**` across segments.
--- @param glob string e.g. "Data/*.csv"
--- @return string
function csv.globToPattern(glob)
  local p = string.gsub(glob, "[%^%$%(%)%%%.%[%]%+%-%?]", "%%%0")
  p = string.gsub(p, "%*%*", "\1")
  p = string.gsub(p, "%*", "[^/]*")
  p = string.gsub(p, "\1", ".*")
  return "^" .. p .. "$"
end

-- `**/` also matches no folder at all, which a Lua pattern can't say in one go
local function globMatches(path, glob)
  if string.match(path, csv.globToPattern(glob)) then
    return true
  end
  local shallow = string.gsub(glob, "%*%*/", "")
  return shallow ~= glob and string.match(path, csv.globToPattern(shallow)) ~= nil
end

--- The tags whose `csv` declaration claims `path`, sorted by name.
--- @param path string a file path in the space
--- @return table list of { tag: string, delimiter: string }
function csv.declarationsFor(path)
  local tags = config.get("tags", {}) or {}
  local names = {}
  for name, def in pairs(tags) do
    if type(def) == "table" and type(def.csv) == "table" then
      table.insert(names, name)
    end
  end
  table.sort(names)
  local result = {}
  for _, name in ipairs(names) do
    local decl = tags[name].csv
    local files = decl.files or {}
    if type(files) == "string" then
      files = { files }
    end
    for _, glob in ipairs(files) do
      if globMatches(path, glob) then
        table.insert(result, { tag = name, delimiter = decl.delimiter or "," })
        break
      end
    end
  end
  return result
end

--- Turns a CSV header into an attribute name, as Markdown table headers are.
--- @param name string the header text
--- @return string
function csv.cleanHeader(name)
  local trimmed = string.match(name, "^%s*(.-)%s*$")
  return string.lower((string.gsub(trimmed, "[^%w]+", "_")))
end

-- Attributes every row sets itself, or the index reserves
local RESERVED = {
  pos = true, range = true, ref = true, tag = true, tags = true,
  itags = true, page = true, file = true, row = true,
}

local function hasType(prop, wanted)
  local t = prop.type
  if type(t) == "table" then
    for _, v in ipairs(t) do
      if wanted[v] then
        return true
      end
    end
    return false
  end
  if wanted[t] then
    return true
  end
  -- schema.nullable(...) compiles to anyOf: [{type = ...}, {type = "null"}]
  for _, key in ipairs({ "anyOf", "oneOf", "allOf" }) do
    if type(prop[key]) == "table" then
      for _, sub in ipairs(prop[key]) do
        if type(sub) == "table" and hasType(sub, wanted) then
          return true
        end
      end
    end
  end
  return false
end

local function toNumber(s)
  return tonumber(s) or s
end

local function toBoolean(s)
  local l = string.lower(s)
  if l == "true" then
    return true
  elseif l == "false" then
    return false
  end
  return s
end

-- The converter for attribute `name`, from the first tag whose schema has it.
-- The second result says whether a schema declares it at all.
local function converterFor(name, schemas)
  for _, schema in ipairs(schemas) do
    local prop = schema.properties and schema.properties[name]
    if type(prop) == "table" then
      if hasType(prop, { number = true, integer = true }) then
        return toNumber, true
      elseif hasType(prop, { boolean = true }) then
        return toBoolean, true
      end
      return nil, true
    end
  end
  return nil, false
end

-- A plain decimal number: no hex, no padding, and no leading zero (IDs, zip codes)
local function looksNumeric(s)
  if not (string.match(s, "^[-+]?%d+%.?%d*$")
      or string.match(s, "^[-+]?%d*%.%d+$")
      or string.match(s, "^[-+]?%d+%.?%d*[eE][-+]?%d+$")) then
    return false
  end
  if string.match(s, "^[-+]?0%d") then
    return false
  end
  return tonumber(s) ~= nil
end

local function looksBoolean(s)
  local l = string.lower(s)
  return l == "true" or l == "false"
end

-- For a column no schema declares: numbers if every non-empty cell is one,
-- booleans if every one is true or false, otherwise text
local function inferConverter(records, column)
  local numeric, boolean, any = true, true, false
  for r = 2, #records do
    local value = records[r][column]
    if value and value ~= "" then
      any = true
      numeric = numeric and looksNumeric(value)
      boolean = boolean and looksBoolean(value)
      if not numeric and not boolean then
        return nil
      end
    end
  end
  if not any then
    return nil
  elseif numeric then
    return toNumber
  elseif boolean then
    return toBoolean
  end
  return nil
end

--- Builds the row objects of a CSV file for the tags that claim it.
--- @param path string the CSV file's path
--- @param text string the CSV file's content
--- @param decls table list of { tag, delimiter } from csv.declarationsFor, sorted by tag
--- @return table list of row objects
function csv.buildRows(path, text, decls)
  local delimiter = decls[1].delimiter
  local tagDefs = config.get("tags", {}) or {}
  local tagNames = {}
  local schemas = {}
  for _, d in ipairs(decls) do
    table.insert(tagNames, d.tag)
    if d.delimiter ~= delimiter then
      print("[csv] tags claiming " .. path .. " disagree on the delimiter; using \"" .. delimiter .. "\" from " .. decls[1].tag)
    end
    local schema = type(tagDefs[d.tag]) == "table" and tagDefs[d.tag].schema
    if type(schema) == "table" then
      table.insert(schemas, schema)
    end
  end

  -- The first tag is the row's tag; `tags` holds the others, as hashtags on a table row do
  local extraTags = {}
  for i = 2, #tagNames do
    table.insert(extraTags, tagNames[i])
  end

  local records = csv.parse(text, { delimiter = delimiter })
  local rows = {}
  if #records == 0 then
    return rows
  end

  -- Per column: its attribute name (nil to drop it) and converter
  local columns = {}
  for i, header in ipairs(records[1]) do
    local name = csv.cleanHeader(header)
    if name ~= "" and not RESERVED[name] then
      local convert, declared = converterFor(name, schemas)
      if not declared then
        convert = inferConverter(records, i)
      end
      columns[i] = { name = name, convert = convert }
    end
  end

  for r = 2, #records do
    local n = r - 1
    local row = {
      tag = tagNames[1],
      -- Left out when empty: an empty Lua table would reach the index as {}
      tags = #extraTags > 0 and extraTags or nil,
      itags = tagNames,
      ref = path .. "@" .. n,
      file = path,
      row = n,
    }
    for i, value in ipairs(records[r]) do
      local col = columns[i]
      if col and value ~= "" then
        if col.convert then
          row[col.name] = col.convert(value)
        else
          row[col.name] = value
        end
      end
    end
    table.insert(rows, row)
  end
  return rows
end

local function isCsv(path)
  return string.lower(string.sub(path, -4)) == ".csv"
end

-- A value as text that only changes when the value does: keys sorted, functions left out
local function stableText(v)
  if type(v) ~= "table" then
    return type(v) .. ":" .. tostring(v)
  end
  local keys, byKey = {}, {}
  for k, x in pairs(v) do
    if type(x) ~= "function" then
      local key = tostring(k)
      byKey[key] = x
      table.insert(keys, key)
    end
  end
  table.sort(keys)
  local parts = {}
  for _, key in ipairs(keys) do
    table.insert(parts, key .. "=" .. stableText(byKey[key]))
  end
  return "{" .. table.concat(parts, ",") .. "}"
end

--- What a file's rows depend on besides its content: the tags claiming it, the delimiter, and those tags' schemas and `mustValidate`.
--- @param decls table list of { tag, delimiter } from csv.declarationsFor
--- @return string
function csv.claimFingerprint(decls)
  local tagDefs = config.get("tags", {}) or {}
  local parts = {}
  for _, d in ipairs(decls) do
    local def = type(tagDefs[d.tag]) == "table" and tagDefs[d.tag] or {}
    table.insert(parts, stableText({
      tag = d.tag,
      delimiter = d.delimiter,
      schema = def.schema,
      mustValidate = def.mustValidate,
    }))
  end
  return table.concat(parts, ";")
end

--- Indexes the rows of a CSV file for the tags that claim it; does nothing for other files. Errors are logged, not raised.
--- @param path string the file's path
function csv.indexFile(path)
  if not isCsv(path) then
    return
  end
  local decls = csv.declarationsFor(path)
  if #decls == 0 then
    return
  end
  local started = os.clock()
  local ok, err = pcall(function()
    local text = encoding.utf8Decode(space.readDocument(path))
    local rows = csv.buildRows(path, text, decls)
    -- What csv.reconcile compares to find files whose claim changed
    table.insert(rows, {
      tag = "csv-file",
      ref = path .. "@csv",
      file = path,
      claim = csv.claimFingerprint(decls),
      rows = #rows,
    })
    index.indexObjects(path, rows)
    print("[csv] indexed " .. (#rows - 1) .. " rows from " .. path .. " in "
      .. math.floor((os.clock() - started) * 1000) .. " ms")
  end)
  if not ok then
    print("[csv] could not index " .. path .. ": " .. tostring(err))
  end
end

local function reindexFile(name)
  index.clearFileIndex(name)
  -- Clearing also drops the file's own object, which the document indexer stored
  index.indexObjects(name, { space.getDocumentMeta(name) })
  csv.indexFile(name)
end

--- Reindexes every CSV file in the space.
--- @return number how many CSV files were reindexed
function csv.reindex()
  local count = 0
  for _, doc in ipairs(space.listDocuments()) do
    if isCsv(doc.name) then
      reindexFile(doc.name)
      count = count + 1
    end
  end
  return count
end

--- Reindexes only the CSV files whose claim changed since they were indexed: newly claimed, claimed differently, or no longer claimed. Runs on `index:scriptsLoaded`.
--- @return number how many CSV files were reindexed
function csv.reconcile()
  local indexed = {}
  for _, o in ipairs(query[[from o = index.tag("csv-file")]]) do
    indexed[o.file] = o.claim
  end
  local count = 0
  for _, doc in ipairs(space.listDocuments()) do
    local name = doc.name
    if isCsv(name) then
      local decls = csv.declarationsFor(name)
      local claim = #decls > 0 and csv.claimFingerprint(decls) or nil
      if claim ~= indexed[name] then
        reindexFile(name)
        count = count + 1
      end
    end
  end
  return count
end
```
