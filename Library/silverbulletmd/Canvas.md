---
name: Library/silverbulletmd/Canvas
tags: meta/library
description: Interactive JSON Canvas (.canvas) editor and indexer.
files:
- Canvas/canvas-editor.js
---
An interactive visual editor, read-only embed widget, and Space Lua indexer for [JSON Canvas](https://jsoncanvas.org/) (`.canvas`) files.

# Features
* **Visual document editor:** opening any `.canvas` file launches an interactive pan-and-zoom canvas editor with text cards, file cards, groups, edges, colors, undo/redo, and 3-way conflict merging on save.
* **Space indexing:** every `.canvas` file is indexed as a `canvas` object, each node as a `canvas-node` object (with spatial group containment and `#tag` inheritance), and file nodes, wikilinks in text nodes, and edges as native `relation` objects so Linked Mentions and graph queries work across pages and canvases.
* **Inline embeds:** transclude with `![[Path/To/Board.canvas]]`, embed with `${canvas.render("Path/To/Board.canvas")}`, or write inline JSON in a ` ```canvas ` fenced code block.

# Commands
* **`Canvas: New`**: prompts for a path (appending `.canvas` if omitted), creates an empty canvas file, and opens it.

# Querying indexed canvases
Canvas objects expose three tags in the index:

* `canvas`: one object per `.canvas` file (`file`, `name`, `nodeCount`, `edgeCount`).
* `canvas-node`: one object per node (`canvas`, `id`, `type`, `x`, `y`, `width`, `height`, `color`, plus type-specific `text`, `file`/`page`, `url`, or `label`, enclosing `group`/`groups`, and extracted `tags`/`itags`).
* `relation`: native relations for file nodes (`via = "canvas-file"`), wikilinks inside text nodes (`via = "canvas-text"`), and canvas edges (`via = "canvas"`, with `kind` set to the trimmed edge label or `"canvas-edge"`).

```lua
query[[from c = index.tag("canvas") order by c.name]]
```

# API
* `canvas.parse(text)`: parses JSON Canvas text into a table, or returns `nil, err` on invalid input.
* `canvas.buildObjects(path, text, meta)`: builds the list of `canvas`, `canvas-node`, and `relation` objects for a `.canvas` file, or returns `nil, err` on invalid JSON.
* `canvas.indexFile(path)`: indexes a single `.canvas` file; errors are logged and skipped.
* `canvas.reconcile()`: indexes `.canvas` files that are missing a `canvas` object in the index and returns the count.
* `canvas.render(pathOrJson, opts)`: renders a read-only interactive canvas widget for a `.canvas` path or inline JSON string (or a Markdown summary in headless runtimes).

# Canvas Markup Bar
The selection markup bar above a card or edge includes a JSON Canvas 1.0 preset color dropdown (Default, Red, Orange, Yellow, Green, Cyan, Purple) followed by programmable icon buttons registered with `canvas.markupBar.define(spec)` (inspired by `markupBar.define`). Built-in actions are `edit`, `label`, `open`, `promoteToPage`, `duplicate`, and `delete`; call `canvas.markupBar.define` with the same `name` to override one or set `icon = config.unset, label = config.unset` to hide it.

```lua
canvas.markupBar.define {
  name = "copyCardText",
  icon = "copy",
  description = "Copy card text",
  onlyTypes = { "text" },
  order = 40,
  run = function(ctx)
    editor.copyToClipboard(ctx.node.text or "")
    editor.flashNotification("Copied card text")
  end,
}
```

Supported keys: `name`, `icon` (any [Lucide icon](https://silverbullet.md/Reference/Theming/Icons) name via SilverBullet's `icon.svg`), `label` (optional fallback text when no `icon` is set), `description` (tooltip), `onlyTypes` / `exceptTypes` (subset of `"text"`, `"file"`, `"link"`, `"group"`, `"edge"`), `order` (lower appears first), `danger` (red styling), `when` (`function(ctx)` returning boolean), and either `run` (`function(ctx)`) or `command` (SilverBullet command name).

# Implementation
Listeners, commands, document editor, code widget, and markup bar registrations:

```space-lua
event.listen {
  name = "document:index",
  run = function(e)
    local path = e.data
    if type(path) == "string" and string.lower(string.sub(path, -7)) == ".canvas" then
      canvas.indexFile(path)
    end
  end
}

event.listen {
  name = "index:scriptsLoaded",
  run = function()
    canvas.reconcile()
  end
}

command.define {
  name = "Canvas: New",
  run = function()
    local raw = editor.prompt("New canvas path", "")
    if type(raw) ~= "string" then
      return
    end
    local path = string.match(raw, "^%s*(.-)%s*$")
    if path == "" then
      return
    end
    if string.lower(string.sub(path, -7)) ~= ".canvas" then
      path = path .. ".canvas"
    end
    space.writeDocument(path, encoding.utf8Encode('{"nodes":[],"edges":[]}\n'))
    editor.navigate(path)
  end
}

documentEditor.define {
  name = "Canvas",
  extensions = { "canvas" },
  open = function(ctx)
    return canvas.openEditor(ctx)
  end,
  embed = function(path, opts)
    local height = opts and opts.dimension and opts.dimension.height or 420
    return canvas.render(path, { height = height })
  end
}

codeWidget.define {
  language = "canvas",
  render = function(bodyText)
    return canvas.render(bodyText)
  end
}

canvas = canvas or {}
canvas.markupBar = canvas.markupBar or {}

--- Registers or updates an action button on the canvas selection markup bar.
--- @param spec table
function canvas.markupBar.define(spec)
  if type(spec) ~= "table" or type(spec.name) ~= "string" or spec.name == "" then
    error("canvas.markupBar.define requires a non-empty `name`")
  end
  config.merge({ "canvas", "markupBar", spec.name }, spec)
end

local builtinMarkupBarActions = {
  {
    name = "edit", icon = "pencil", description = "Edit",
    onlyTypes = { "text", "group" }, order = 10,
    run = function(ctx) ctx.startEdit() end,
  },
  {
    name = "label", icon = "tag", description = "Edit label",
    onlyTypes = { "edge" }, order = 10,
    run = function(ctx) ctx.startEdit() end,
  },
  {
    name = "open", icon = "external-link", description = "Open",
    onlyTypes = { "file", "link" }, order = 15,
    run = function(ctx) ctx.openSelected(false) end,
  },
  {
    name = "promoteToPage", icon = "file-plus", description = "Promote to page",
    onlyTypes = { "text" }, order = 25,
    run = function(ctx) canvas.promoteNodeToPage(ctx) end,
  },
  {
    name = "duplicate", icon = "copy", description = "Duplicate",
    onlyTypes = { "text", "file", "link", "group" }, order = 35,
    run = function(ctx) canvas.duplicateNode(ctx) end,
  },
  {
    name = "delete", icon = "trash-2", description = "Delete",
    danger = true, order = 100,
    run = function(ctx) ctx.deleteSelection() end,
  },
}

for _, spec in ipairs(builtinMarkupBarActions) do
  canvas.markupBar.define(spec)
end
```

Parsing, indexing, rendering, and editor wiring (loaded on first use):

```space-lua
-- lazy: true
canvas = canvas or {}

local BUNDLE_PATH = "Library/silverbulletmd/Canvas/canvas-editor.js"

local function isCanvas(path)
  return type(path) == "string" and string.lower(string.sub(path, -7)) == ".canvas"
end

local function isMarkdownFile(file)
  return type(file) == "string" and string.lower(string.sub(file, -3)) == ".md"
end

local function stripMd(file)
  return string.sub(file, 1, -4)
end

local function trim(s)
  return type(s) == "string" and string.match(s, "^%s*(.-)%s*$") or ""
end

local function firstLineExcerpt(text)
  if type(text) ~= "string" then
    return ""
  end
  for line in string.gmatch(string.gsub(text, "\r\n", "\n"), "[^\n]+") do
    local t = trim(line)
    if t ~= "" then
      return #t > 120 and (string.sub(t, 1, 120) .. "…") or t
    end
  end
  return ""
end

local function extractTags(text, seen, out)
  if type(text) ~= "string" or text == "" then
    return
  end
  for tag in string.gmatch(" " .. text, "%s#([%a][%w_%-/]*)") do
    if not seen[tag] then
      seen[tag] = true
      table.insert(out, tag)
    end
  end
end

local function groupDisplayName(g)
  local lbl = trim(g.label)
  return lbl ~= "" and lbl or g.id
end

local function isEnclosedBy(node, group)
  if group.id == node.id then
    return false
  end
  if type(node.x) ~= "number" or type(node.y) ~= "number"
      or type(node.width) ~= "number" or type(node.height) ~= "number" then
    return false
  end
  -- An inner group cannot enclose a larger outer group whose center falls inside it
  if node.type == "group" and group.width * group.height <= node.width * node.height then
    return false
  end
  local cx = node.x + node.width / 2
  local cy = node.y + node.height / 2
  return cx >= group.x and cx <= group.x + group.width
      and cy >= group.y and cy <= group.y + group.height
end

local function stripFrontmatter(content)
  local body = string.gsub(content, "\r\n", "\n")
  if string.sub(body, 1, 4) == "---\n" then
    local _, fmEnd = string.find(body, "\n%-%-%-\n", 4)
    if fmEnd then
      body = string.sub(body, fmEnd + 1)
    elseif string.match(body, "\n%-%-%-$") then
      body = ""
    end
  end
  return string.gsub(body, "^%s+", "")
end

local function escapeHtml(s)
  return (string.gsub(string.gsub(string.gsub(tostring(s), "&", "&amp;"), "<", "&lt;"), ">", "&gt;"))
end

local function containsValue(list, value)
  if type(list) ~= "table" then
    return false
  end
  for _, v in ipairs(list) do
    if v == value then
      return true
    end
  end
  return false
end

--- Loads the bundled JSON Canvas editor module from the space.
function canvas.load()
  if not canvas._module then
    canvas._module = js.importFromSpace(BUNDLE_PATH)
  end
  return canvas._module
end

--- Parses JSON Canvas text into a table with `nodes` and `edges`, or returns `nil, err`.
function canvas.parse(text)
  if type(text) ~= "string" then
    return nil, "Expected JSON string"
  end
  if string.match(text, "^%s*$") then
    return { nodes = {}, edges = {} }
  end
  local ok, raw = pcall(function() return js.window.JSON.parse(text) end)
  if not ok then
    return nil, tostring(raw)
  end
  if raw == nil or string.sub(js.stringify(raw) or "", 1, 1) ~= "{" then
    return nil, "Canvas JSON must be an object"
  end
  if raw.nodes ~= nil and string.sub(js.stringify(raw.nodes) or "", 1, 1) ~= "[" then
    return nil, "Canvas 'nodes' must be an array"
  end
  if raw.edges ~= nil and string.sub(js.stringify(raw.edges) or "", 1, 1) ~= "[" then
    return nil, "Canvas 'edges' must be an array"
  end
  local tbl = js.tolua(raw)
  if type(tbl) ~= "table" then
    return nil, "Canvas JSON must be an object"
  end
  tbl.nodes = tbl.nodes or {}
  tbl.edges = tbl.edges or {}
  return tbl
end

local function buildNodeObject(path, node, groupNodes)
  local obj = {
    tag = "canvas-node",
    ref = path .. "@" .. node.id,
    canvas = path,
    id = node.id,
    type = node.type,
    x = node.x,
    y = node.y,
    width = node.width,
    height = node.height,
    color = node.color,
  }
  if node.type == "text" then
    obj.text = node.text
  elseif node.type == "file" then
    obj.file = node.file
    if isMarkdownFile(node.file) then
      obj.page = stripMd(node.file)
    end
  elseif node.type == "link" then
    obj.url = node.url
  elseif node.type == "group" then
    obj.label = node.label
  end

  local enclosingGroups, enclosingLabels = {}, {}
  for _, g in ipairs(groupNodes) do
    if isEnclosedBy(node, g) then
      table.insert(enclosingGroups, g)
      table.insert(enclosingLabels, groupDisplayName(g))
    end
  end
  if #enclosingLabels > 0 then
    obj.group = enclosingLabels[#enclosingLabels]
    obj.groups = enclosingLabels
  end

  local seenTags, extractedTags = {}, {}
  if node.type == "text" then
    extractTags(node.text, seenTags, extractedTags)
  elseif node.type == "group" then
    extractTags(node.label, seenTags, extractedTags)
  end
  for _, g in ipairs(enclosingGroups) do
    extractTags(g.label, seenTags, extractedTags)
  end
  if #extractedTags > 0 then
    obj.tags = extractedTags
    local itags = { "canvas-node" }
    for _, t in ipairs(extractedTags) do
      table.insert(itags, t)
    end
    obj.itags = itags
  end

  return obj
end

local function emitNodeRelations(objects, path, nameWithoutExt, pageLastModified, node, nodeObj)
  if node.type == "file" and type(node.file) == "string" and node.file ~= "" then
    local isMd = isMarkdownFile(node.file)
    table.insert(objects, {
      tag = "relation",
      ref = path .. "@rel:" .. node.id,
      from = path,
      fromTag = "canvas",
      to = isMd and stripMd(node.file) or node.file,
      toTag = isMd and "page" or "document",
      kind = "mention",
      via = "canvas-file",
      page = path,
      snippet = nodeObj.group and (nodeObj.group .. " — " .. nameWithoutExt) or nameWithoutExt,
      pageLastModified = pageLastModified,
    })
  end

  if node.type == "text" and type(node.text) == "string" then
    local idx = 0
    local excerpt = firstLineExcerpt(node.text)
    for rawLink in string.gmatch(node.text, "%[%[(.-)%]%]") do
      local target = trim(string.match(string.match(rawLink, "^([^|]+)") or "", "^([^#@]+)") or "")
      if target ~= "" then
        idx = idx + 1
        table.insert(objects, {
          tag = "relation",
          ref = path .. "@rel:" .. node.id .. ":" .. idx,
          from = path .. "@" .. node.id,
          fromTag = "canvas-node",
          to = target,
          toTag = "page",
          kind = "mention",
          via = "canvas-text",
          page = path,
          snippet = excerpt,
          pageLastModified = pageLastModified,
        })
      end
    end
  end
end

local function emitEdgeRelations(objects, path, pageLastModified, edges, nodeById)
  local function resolveEndpoint(nodeId)
    local node = nodeId and nodeById[nodeId]
    if node and node.type == "file" and isMarkdownFile(node.file) then
      return stripMd(node.file), "page"
    end
    return path .. "@" .. tostring(nodeId or ""), "canvas-node"
  end

  for _, edge in ipairs(edges) do
    if type(edge) == "table" and type(edge.id) == "string" then
      local fromRef, fromTag = resolveEndpoint(edge.fromNode)
      local toRef, toTag = resolveEndpoint(edge.toNode)
      local trimmedLabel = trim(edge.label)
      table.insert(objects, {
        tag = "relation",
        ref = path .. "@" .. edge.id,
        from = fromRef,
        fromTag = fromTag,
        to = toRef,
        toTag = toTag,
        kind = trimmedLabel ~= "" and trimmedLabel or "canvas-edge",
        via = "canvas",
        page = path,
        snippet = edge.label or "",
        pageLastModified = pageLastModified,
        id = edge.id,
        fromNode = edge.fromNode,
        toNode = edge.toNode,
        fromSide = edge.fromSide,
        toSide = edge.toSide,
        fromEnd = edge.fromEnd,
        toEnd = edge.toEnd,
        label = edge.label,
        color = edge.color,
      })
    end
  end
end

--- Builds indexed `canvas`, `canvas-node`, and `relation` objects for a `.canvas` file.
function canvas.buildObjects(path, text, meta)
  local doc, err = canvas.parse(text)
  if not doc then
    return nil, err
  end

  local nodes = doc.nodes or {}
  local edges = doc.edges or {}
  local nameWithoutExt = string.gsub(path, "%.[Cc][Aa][Nn][Vv][Aa][Ss]$", "")
  local pageLastModified = (meta and meta.lastModified) or nil

  local objects = {
    {
      tag = "canvas",
      ref = path,
      file = path,
      name = nameWithoutExt,
      nodeCount = #nodes,
      edgeCount = #edges,
    },
  }

  local nodeById, groupNodes = {}, {}
  for _, node in ipairs(nodes) do
    if type(node) == "table" and type(node.id) == "string" then
      nodeById[node.id] = node
      if node.type == "group"
          and type(node.x) == "number" and type(node.y) == "number"
          and type(node.width) == "number" and type(node.height) == "number" then
        table.insert(groupNodes, node)
      end
    end
  end

  table.sort(groupNodes, function(a, b)
    local areaA, areaB = a.width * a.height, b.width * b.height
    return areaA ~= areaB and (areaA > areaB) or (a.id < b.id)
  end)

  for _, node in ipairs(nodes) do
    if type(node) == "table" and type(node.id) == "string" then
      local nodeObj = buildNodeObject(path, node, groupNodes)
      table.insert(objects, nodeObj)
      emitNodeRelations(objects, path, nameWithoutExt, pageLastModified, node, nodeObj)
    end
  end

  emitEdgeRelations(objects, path, pageLastModified, edges, nodeById)
  return objects
end

--- Indexes a single `.canvas` file; errors are logged and skipped.
function canvas.indexFile(path)
  if not isCanvas(path) then
    return
  end
  local ok, err = pcall(function()
    local text = encoding.utf8Decode(space.readDocument(path))
    local metaOk, meta = pcall(space.getDocumentMeta, path)
    local objects, parseErr = canvas.buildObjects(path, text, metaOk and meta or nil)
    if not objects then
      print("[canvas] could not index " .. path .. ": " .. tostring(parseErr))
      return
    end
    index.indexObjects(path, objects)
  end)
  if not ok then
    print("[canvas] could not index " .. path .. ": " .. tostring(err))
  end
end

local function reindexFile(name)
  index.clearFileIndex(name)
  -- Clearing also drops the file's own object, which the document indexer stored
  local ok, meta = pcall(space.getDocumentMeta, name)
  if ok and meta then
    index.indexObjects(name, { meta })
  end
  canvas.indexFile(name)
end

--- Indexes `.canvas` files missing a `canvas` object in the index.
function canvas.reconcile()
  local indexed = {}
  for _, o in ipairs(query[[from o = index.tag("canvas")]]) do
    indexed[o.file or o.ref] = true
  end
  local count = 0
  for _, doc in ipairs(space.listDocuments()) do
    if isCanvas(doc.name) and not indexed[doc.name] then
      reindexFile(doc.name)
      count = count + 1
    end
  end
  return count
end

local iconSvgCache = {}

local function resolveIconSvg(name)
  if type(name) ~= "string" or name == "" then
    return nil
  end
  if iconSvgCache[name] ~= nil then
    return iconSvgCache[name] or nil
  end
  local svg = nil
  if icon and type(icon.svg) == "function" then
    local ok, res = pcall(icon.svg, name)
    if ok and type(res) == "string" and res ~= "" then
      svg = res
    end
  end
  iconSvgCache[name] = svg or false
  return svg
end

local function buildSharedCallbacks(extra)
  local callbacks = {
    readPagePreview = function(file)
      if not isMarkdownFile(file) then
        return nil
      end
      local ok, content = pcall(space.readPage, stripMd(file))
      if not ok or type(content) ~= "string" then
        return nil
      end
      local body = stripFrontmatter(content)
      return #body > 600 and (string.sub(body, 1, 600) .. "…") or body
    end,
    renderMarkdown = function(md)
      if type(md) ~= "string" then
        return ""
      end
      local ok, html = pcall(function() return markdown.markdownToHtml(md) end)
      return (ok and type(html) == "string") and html or ("<p>" .. escapeHtml(md) .. "</p>")
    end,
    navigate = function(target, newWindow)
      editor.navigate(target, false, newWindow)
    end,
    openUrl = function(url)
      editor.openUrl(url)
    end,
    getIconSvg = function(name)
      return resolveIconSvg(name)
    end,
  }
  if extra then
    for k, v in pairs(extra) do
      callbacks[k] = v
    end
  end
  return callbacks
end

local function suggestPageName(text)
  local line = firstLineExcerpt(text or "")
  line = string.gsub(line, "^#+%s*", "")
  line = string.gsub(line, "[%*_`~%[%]]", "")
  line = string.gsub(line, "[/\\:?*\"<>|]", " ")
  line = trim(string.gsub(line, "%s+", " "))
  return #line > 60 and trim(string.sub(line, 1, 60)) or line
end

--- Promotes a text card to a Markdown page and replaces the card in-place with a file node.
function canvas.promoteNodeToPage(ctx)
  local node = ctx and ctx.node
  if type(node) ~= "table" or node.type ~= "text" then
    return
  end
  local raw = editor.prompt("Promote card to page", suggestPageName(node.text))
  local pageName = trim(raw)
  if pageName == "" then
    return
  end
  if isMarkdownFile(pageName) then
    pageName = stripMd(pageName)
  end
  space.writePage(pageName, node.text or "")
  local replacement = {
    id = node.id,
    type = "file",
    file = pageName .. ".md",
    x = node.x,
    y = node.y,
    width = node.width,
    height = node.height,
    color = node.color,
  }
  ctx.replaceNode(node.id, replacement)
  editor.flashNotification("Promoted card to " .. pageName)
end

--- Duplicates a selected node with a fresh ID offset by (+30, +30).
function canvas.duplicateNode(ctx)
  local node = ctx and ctx.node
  if type(node) ~= "table" then
    return
  end
  local copy = {}
  for k, v in pairs(node) do
    copy[k] = v
  end
  copy.id = canvas.load().generateId()
  copy.x = (node.x or 0) + 30
  copy.y = (node.y or 0) + 30
  ctx.addNode(copy)
end

--- Resolves enabled actions for a canvas selection target.
function canvas.resolveActions(target, actionCtx)
  local configured = config.get("canvas.markupBar", {}) or {}
  local targetType = target.kind == "edge" and "edge" or (target.node and target.node.type)
  if not targetType then
    return {}
  end
  local defs = {}
  for name, def in pairs(configured) do
    local hasDisplay = type(def) == "table"
      and ((type(def.icon) == "string" and def.icon ~= "")
        or (type(def.label) == "string" and def.label ~= ""))
    if hasDisplay then
      local allowed = (type(def.onlyTypes) ~= "table" or containsValue(def.onlyTypes, targetType))
        and (type(def.exceptTypes) ~= "table" or not containsValue(def.exceptTypes, targetType))
      if allowed and type(def.when) == "function" then
        local ok, res = pcall(def.when, actionCtx)
        allowed = ok and res
      end
      if allowed and (type(def.run) == "function" or type(def.command) == "string") then
        table.insert(defs, {
          name = name,
          order = type(def.order) == "number" and def.order or 50,
          def = def,
        })
      end
    end
  end
  table.sort(defs, function(a, b)
    return a.order ~= b.order and (a.order < b.order) or (a.name < b.name)
  end)
  local result = {}
  for _, item in ipairs(defs) do
    local def = item.def
    table.insert(result, {
      id = item.name,
      icon = def.icon,
      iconSvg = resolveIconSvg(def.icon),
      label = def.label,
      title = def.description or def.label or item.name,
      danger = def.danger == true,
      run = function()
        if type(def.run) == "function" then
          def.run(actionCtx)
        elseif type(def.command) == "string" then
          editor.invokeCommand(def.command)
        end
      end,
    })
  end
  return result
end

local function pickSpaceFile()
  local options = {}
  local okPages, pageList = pcall(space.listPages)
  if okPages and type(pageList) == "table" then
    for _, p in ipairs(pageList) do
      if type(p) == "table" and type(p.name) == "string" then
        table.insert(options, { name = p.name .. ".md", description = "Page" })
      end
    end
  end
  local okDocs, docList = pcall(space.listDocuments)
  if okDocs and type(docList) == "table" then
    for _, d in ipairs(docList) do
      if type(d) == "table" and type(d.name) == "string" and not isCanvas(d.name) then
        table.insert(options, { name = d.name, description = "Document" })
      end
    end
  end
  local picked = editor.filterBox("Add page or file", options)
  return (type(picked) == "table" and type(picked.name) == "string") and picked.name or nil
end

--- Opens the interactive JSON Canvas document editor for `documentEditor.define`.
function canvas.openEditor(ctx)
  local mod = canvas.load()
  local currentPath = ctx.meta and ctx.meta.name or ""
  local lastLoadedModified = ctx.meta and ctx.meta.lastModified or nil
  local initialText = ctx.data and encoding.utf8Decode(ctx.data) or '{"nodes":[],"edges":[]}\n'
  local initialFocusNodeId = ctx.details and ctx.details.type == "header" and ctx.details.header or nil
  local editorHandle

  local callbacks = buildSharedCallbacks({
    onDirty = function()
      if ctx.markDirty then ctx.markDirty() end
    end,
    getActions = function(target)
      local luaTarget = js and js.tolua and js.tolua(target) or target
      local actionCtx = {
        path = currentPath,
        kind = luaTarget.kind,
        node = luaTarget.node,
        edge = luaTarget.edge,
        getCanvas = function()
          local c = editorHandle.getCanvas()
          return js and js.tolua and js.tolua(c) or c
        end,
        addNode = function(node) return editorHandle.addNode(node) end,
        updateNode = function(id, patch) return editorHandle.updateNode(id, patch) end,
        replaceNode = function(id, nextNode) return editorHandle.replaceNode(id, nextNode) end,
        deleteSelection = function() return editorHandle.deleteSelection() end,
        startEdit = function() editorHandle.startEdit() end,
        openSelected = function(newWindow) editorHandle.openSelected(newWindow or false) end,
      }
      return canvas.resolveActions(luaTarget, actionCtx)
    end,
    pickFile = pickSpaceFile,
  })

  editorHandle = mod.mountCanvasEditor({
    container = ctx.container,
    initialText = initialText,
    path = currentPath,
    readOnly = ctx.readOnly or false,
    initialFocusNodeId = initialFocusNodeId,
    callbacks = callbacks,
  })

  return {
    openFile = function(data, meta, details)
      local text = data and encoding.utf8Decode(data) or '{"nodes":[],"edges":[]}\n'
      local newPath = (meta and meta.name) or currentPath
      local samePath = (newPath == currentPath)
      local focusNodeId = details and details.type == "header" and details.header or nil
      editorHandle.applyExternalText(text, samePath, focusNodeId)
      currentPath = newPath
      lastLoadedModified = samePath and ((meta and meta.lastModified) or lastLoadedModified)
        or (meta and meta.lastModified or nil)
    end,
    requestSave = function()
      if not editorHandle.isDirty() then
        return
      end
      -- Merge remote changes before saving if the file changed since last load
      local metaOk, remoteMeta = pcall(space.getDocumentMeta, currentPath)
      if metaOk and remoteMeta and remoteMeta.lastModified and lastLoadedModified
          and remoteMeta.lastModified ~= lastLoadedModified then
        local readOk, remoteBytes = pcall(space.readDocument, currentPath)
        if readOk and remoteBytes then
          editorHandle.applyExternalText(encoding.utf8Decode(remoteBytes), true)
        end
      end
      ctx.save(encoding.utf8Encode(editorHandle.getText()))
      editorHandle.markSaved()
      local afterOk, afterMeta = pcall(space.getDocumentMeta, currentPath)
      if afterOk and afterMeta and afterMeta.lastModified then
        lastLoadedModified = afterMeta.lastModified
      end
    end,
    focus = function() editorHandle.focus() end,
    updateTheme = function() end,
    destroy = function() editorHandle.destroy() end,
  }
end

local function renderHeadlessSummary(canvasPath, text)
  local parsed, err = canvas.parse(text)
  if not parsed then
    return widget.new { markdown = "Invalid JSON Canvas: " .. tostring(err), display = "block" }
  end
  local lines = {
    "**" .. (canvasPath or "Canvas") .. "** (" .. #parsed.nodes .. " nodes, " .. #parsed.edges .. " edges)",
  }
  for _, n in ipairs(parsed.nodes) do
    if n.type == "file" and n.file then
      table.insert(lines, "* File: `" .. n.file .. "`")
    elseif n.type == "link" and n.url then
      table.insert(lines, "* Link: " .. n.url)
    elseif n.type == "group" then
      table.insert(lines, "* Group: " .. groupDisplayName(n))
    elseif n.type == "text" then
      local excerpt = firstLineExcerpt(n.text)
      if excerpt ~= "" then
        table.insert(lines, "* " .. excerpt)
      end
    end
  end
  return widget.new { markdown = table.concat(lines, "\n"), display = "block" }
end

--- Renders a read-only JSON Canvas widget for a `.canvas` file path or inline JSON string.
function canvas.render(pathOrJson, opts)
  if type(pathOrJson) ~= "string" then
    return widget.new { markdown = "Invalid JSON Canvas input", display = "block" }
  end
  local trimmed = trim(pathOrJson)
  local canvasPath = nil
  local text = pathOrJson
  if string.sub(trimmed, 1, 1) ~= "{" then
    canvasPath = trimmed
    local ok, bytes = pcall(space.readDocument, canvasPath)
    if not ok or not bytes then
      return widget.new {
        markdown = "Could not load canvas `" .. canvasPath .. "`",
        display = "block",
      }
    end
    text = encoding.utf8Decode(bytes)
  end

  if not js.window.document then
    return renderHeadlessSummary(canvasPath, text)
  end

  local div = js.window.document.createElement("div")
  div.className = "sb-canvas-widget"
  div.style.height = (opts and opts.height) or "420px"
  div.style.width = "100%"

  local extra = canvasPath and { openCanvas = function() editor.navigate(canvasPath) end } or nil
  canvas.load().mountCanvasEditor({
    container = div,
    initialText = text,
    path = canvasPath,
    readOnly = true,
    callbacks = buildSharedCallbacks(extra),
  })

  return widget.new { html = div, display = "block" }
end
```
