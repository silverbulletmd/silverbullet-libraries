---
name: Library/silverbulletmd/Issues
tags: meta/library
description: "Lightweight page-based issue tracking with a predefined #issue schema, icon, and query templates."
---
Lightweight, page-based issue tracking for SilverBullet. Think of it as a fancier version of tasks. Each issue is an ordinary page tagged `#issue` with a stable auto-numbered page name (such as `Issues/ISS-00001`) and a human-readable `displayName`.

# Model and schema
Tag any page with `#issue` (or run ${widgets.commandButton("Issue: New")}) to track it as an issue. All fields below are optional, so a minimal page with only `tags: issue` is valid.

| Attribute | Type | Notes |
| --- | --- | --- |
| `displayName` | string | Human-readable title shown in links, queries, and pickers (while the page name holds the stable ID like `Issues/ISS-00001`). |
| `status` | `open` \| `in-progress` \| `blocked` \| `done` \| `canceled` | Workflow state (overridable). |
| `priority` | `urgent` \| `high` \| `medium` \| `low` | Relative urgency. |
| `assignee` | `@name` list or string | One or more identities, e.g. `@sam` or `["@sam", "@alex"]`. Open issues (`not o.done`) automatically appear in the assignee's Mention Inbox. |
| `due` | `YYYY-MM-DD` date | Target due date. |
| `blockedBy` | list of `#issue` links | Issue pages blocking this one, e.g. `["[[Issues/ISS-00001]]"]`. |
| `rank` | number | Optional manual backlog rank (managed automatically by `issues.backlog()`). |
| `done` | boolean (read-only) | Computed during indexing: `true` when `status` is marked `done = true` in the `#issue` schema (by default `done` or `canceled`), otherwise `false`. |
| `priorityOrder` | number (read-only) | Computed during indexing: `1` (`urgent`) through `4` (`low`), or `5` when unset. |

# Configuration
Configure the library in a `space-lua` block on your [[Library/Config]] page (or in Configuration → Issues):

* `issues.prefix` — page-name prefix placed before the auto-incrementing issue number (default `"Issues/ISS-"`).
* `issues.pad` — minimum number of zero-padded digits in generated issue numbers (default `5`, e.g. `Issues/ISS-00001`; set `0` for no padding).

```lua
config.set("issues.prefix", "Issues/ENG-")
```

## Customizing statuses and priorities
The `#issue` tag's schema is the single source of truth for allowed `status` and `priority` values, along with their icons, colors, and which statuses count as completed (`done = true`). Edit `status` or `priority` values, icons, and colors directly in **Workbench → Schema → `issue`**.

# Commands
* **`Issue: New`** — prompts for a human-readable title, auto-generates the next issue page name (e.g. `Issues/ISS-00001`), sets `displayName` and the initial status (`issues.defaultStatus()`), and opens the new page.

# Query recipes
Paste any of these live queries onto a project or overview page. `templates.issueItem` is also offered automatically in the Workbench Query Editor when querying `#issue`.

## Reorderable backlog
Drag rows to prioritize your backlog. Reordering writes directly to each issue's `rank` frontmatter attribute:

```markdown
${issues.backlog()}
```

You can also pass any filtered query, e.g. `${issues.backlog(query[[from i = index.pages("issue") where i.status == "open"]])}`.

## Open issues by priority and due date
List with styled status and priority chips, assignees, and due dates:

```markdown
${query[[
  from i = index.pages("issue")
  where not i.done
  order by i.priorityOrder asc, i.due asc
  select templates.issueItem(i)
]]}
```

## Custom issue table
Combine `issues.key`, `markdown.link`, `issues.statusChip`, and `issues.priorityChip` in a table query:

```markdown
${query[[
  from i = index.pages("issue")
  where not i.done
  order by i.priorityOrder asc, i.due asc
  select {
    ID = issues.key(i),
    Issue = markdown.link(i),
    Status = issues.statusChip(i),
    Priority = issues.priorityChip(i),
    Assignee = i.assignee,
    Due = i.due,
  }
]]}
```

## Issues assigned to `@sam`
Matches both string and list `assignee` values:

```markdown
${query[[
  from i = index.pages("issue")
  where not i.done and identity.includes(i.assignee, "sam")
  order by i.priorityOrder asc, i.due asc
  select templates.issueItem(i)
]]}
```

## Blocked issues
Lists issues marked `blocked` or referencing another issue in `blockedBy`:

```markdown
${query[[
  from i = index.pages("issue")
  where not i.done and (i.status == "blocked" or (i.blockedBy and #i.blockedBy > 0))
  order by i.priorityOrder asc, i.due asc
  select templates.issueItem(i)
]]}
```

## Dashboard summary
If you also install the optional [[Library/silverbulletmd/Dashboard|Dashboard]] library, you can display issue counts in a responsive grid:

```markdown
${widgets.grid {
  widgets.stat("Open", #query[[from i = index.pages("issue") where i.status == "open"]], { tone = "info" }),
  widgets.stat("In Progress", #query[[from i = index.pages("issue") where i.status == "in-progress"]], { tone = "accent" }),
  widgets.stat("Blocked", #query[[from i = index.pages("issue") where i.status == "blocked"]], { tone = "danger" }),
  widgets.stat("Done", #query[[from i = index.pages("issue") where i.status == "done"]], { tone = "success" }),
}}
```

# API
* `issues.statuses()` — allowed status names from the `#issue` schema.
* `issues.defaultStatus()` — first non-done status in the `#issue` schema (fallback `"open"`).
* `issues.closedStatus()` — first `done = true` status in the `#issue` schema (fallback `"done"`).
* `issues.nextName(prefix?)` — next unused numbered page name via `space.nextNumberedPageName` using `issues.prefix` and `issues.pad`.
* `issues.new(title?, opts?)` — creates and opens a new `#issue` page (prompting for a title when omitted).
* `issues.key(pageOrIssue)` — leaf segment of an issue's page name (e.g. `"ISS-00001"` from `"Issues/ISS-00001"`).
* `issues.statusChip(issueOrStatus)` — inline `widgets.enumChip` styled from the `#issue` schema's `status.values` (or neutral `unset` when missing).
* `issues.priorityChip(issueOrPriority)` — inline `widgets.enumChip` styled from `priority.values`, or `""` when unset.
* `issues.setStatus(pageOrIssue, newStatus)` — validates `newStatus` against the `#issue` schema and updates the page's `status` frontmatter.
* `issues.backlog(items?, opts?)` — drag-and-drop reorderable issue list backed by `widgets.orderableList` and each issue's `rank` attribute (defaults to open `#issue` pages; sorted by `rank`, then `priorityOrder` and `name`).
* `templates.issueItem(i)` — bullet-list query template for `#issue` objects.

# Implementation
## Configuration and `#issue` tag
```space-lua
-- boot: true
-- priority: 10

config.defineCategory {
  name = "Issues",
  description = "Configure the Issues library.",
  priority = 40,
}

config.define("issues", {
  description = "Configure the Issues library",
  type = "object",
  properties = {
    prefix = {
      type = "string",
      default = "Issues/",
      description = "Page-name prefix placed before the auto-incrementing issue number (e.g. 'Issues/ENG-' yields 'Issues/ENG-00001').",
      ui = { category = "Issues", label = "New issue page prefix", priority = 3 },
    },
    pad = {
      type = "number",
      default = 5,
      description = "Minimum zero-padded digits in generated issue numbers (0 for no padding).",
      ui = { category = "Issues", label = "Issue number zero-padding", priority = 4 },
    },
  },
  additionalProperties = false,
})

tag.define {
  name = "issue",
  icon = "circle-dot",
  schema = {
    type = "object",
    properties = {
      displayName = schema.nullable("string"),
      status = schema.enum {
        { value = "open",
          icon = "circle-dot",
          color = "#3b82f6" },
        { value = "in-progress",
          icon = "circle-play",
          color = "#8b5cf6" },
        { value = "blocked",
          icon = "ban",
          color = "#ef4444" },
        { value = "done",
          icon = "circle-check",
          color = "#16a34a",
          done = true },
        { value = "canceled",
          icon = "circle-x",
          color = "#64748b",
          done = true },
      },
      priority = schema.enum {
        { value = "urgent",
          icon = "flame",
          color = "#ef4444" },
        { value = "high",
          icon = "arrow-up",
          color = "#d97706" },
        { value = "medium",
          icon = "minus",
          color = "#3b82f6" },
        { value = "low",
          icon = "arrow-down",
          color = "#64748b" },
      },
      assignee = schema.identities {
        mention = function(o) return not o.done end,
      },
      due = schema.date(),
      blockedBy = schema.array(schema.ref("issue")),
      rank = schema.number(),
      done = { type = "boolean", readOnly = true },
      priorityOrder = { type = "number", readOnly = true },
    },
  },
  transform = function(o)
    local st = schema.property("issue", "status")
    local meta = st and st.values and o.status and st.values[o.status]
    o.done = type(meta) == "table" and meta.done == true
    local pr = schema.property("issue", "priority")
    local list = pr and pr.enum or {}
    local rank = #list + 1
    for idx, candidate in ipairs(list) do
      if candidate == o.priority then rank = idx; break end
    end
    o.priorityOrder = rank
    return o
  end,
}
```

## Helpers, query templates, and commands
```space-lua
-- priority: 10
issues = issues or {}
templates = templates or {}

local function statusSchema()
  return schema.property("issue", "status") or {}
end

local function isDoneStatus(status)
  local values = statusSchema().values
  return type(values) == "table" and type(values[status]) == "table" and values[status].done == true
end

local function pageNameOf(pageOrIssue)
  if type(pageOrIssue) == "string" and pageOrIssue ~= "" then return pageOrIssue end
  if type(pageOrIssue) == "table" and (pageOrIssue.tag == nil or pageOrIssue.tag == "page") then
    local name = pageOrIssue.name or pageOrIssue.page
    if type(name) == "string" and name ~= "" then return name end
  end
  return nil
end

local function currentIssue()
  local page = editor.getCurrentPageMeta()
  if page and table.includes(page.tags or {}, "issue") then return page end
  editor.flashNotification("Current page is not tagged #issue.", "error")
  return nil
end

--- Returns the allowed issue status names from the `#issue` tag schema.
--- @return string[]
--- @see Library/silverbulletmd/Issues
function issues.statuses()
  return statusSchema().enum or {}
end

--- Returns the initial status for new issues (first non-done status in the `#issue` schema).
--- @return string
--- @see Library/silverbulletmd/Issues
function issues.defaultStatus()
  local list = issues.statuses()
  for _, status in ipairs(list) do
    if not isDoneStatus(status) then return status end
  end
  return list[1] or "open"
end

--- Returns the closing status used by `Issue: Close` (first done status in the `#issue` schema).
--- @return string
--- @see Library/silverbulletmd/Issues
function issues.closedStatus()
  for _, status in ipairs(issues.statuses()) do
    if isDoneStatus(status) then return status end
  end
  return "done"
end

--- Computes the next unused numbered issue page name.
--- @param prefix? string page-name prefix (default `config.get("issues.prefix", "Issues/ISS-")`)
--- @return string
--- @see Library/silverbulletmd/Issues
function issues.nextName(prefix)
  return space.nextNumberedPageName(
    prefix or config.get("issues.prefix", "Issues/ISS-"),
    { pad = config.get("issues.pad", 5) }
  )
end

--- Returns the leaf segment of an issue's page name (e.g. `"ISS-00001"` from `"Issues/ISS-00001"`).
--- @param pageOrIssue string|table
--- @return string
--- @see Library/silverbulletmd/Issues
function issues.key(pageOrIssue)
  local name = pageNameOf(pageOrIssue)
  return name and (name:match("[^/]+$") or name) or ""
end

--- Creates a new `#issue` page with an auto-incremented name and optional `displayName`.
--- @param title? string human-readable title (`displayName`); prompts interactively when omitted
--- @param opts? table `{ prefix?: string, name?: string }`
--- @return string? created page name, or nil if canceled or failed
--- @see Library/silverbulletmd/Issues
function issues.new(title, opts)
  opts = opts or {}
  local pageName = opts.name or issues.nextName(opts.prefix)
  if title == nil then
    title = editor.prompt("New issue (" .. pageName .. ") — title", "")
    if title == nil then return nil end
  end
  title = string.trim(tostring(title))
  if space.pageExists(pageName) then
    editor.flashNotification("Page " .. pageName .. " already exists.", "error")
    return nil
  end
  local attrs = { tags = "issue", status = issues.defaultStatus() }
  if title ~= "" then attrs.displayName = title end
  local ok, err = pcall(object.createPage, pageName, attrs, "\n")
  if not ok then
    editor.flashNotification("Failed to create issue: " .. tostring(err), "error")
    return nil
  end
  editor.navigate(pageName)
  return pageName
end

--- Updates the `status` frontmatter field of an issue page.
--- @param pageOrIssue string|table
--- @param newStatus string
--- @return boolean
--- @see Library/silverbulletmd/Issues
function issues.setStatus(pageOrIssue, newStatus)
  local pageName = pageNameOf(pageOrIssue)
  if not pageName then
    editor.flashNotification("Invalid issue target.", "error")
    return false
  end
  local allowed = issues.statuses()
  if type(newStatus) ~= "string" or newStatus == "" or (#allowed > 0 and not table.includes(allowed, newStatus)) then
    editor.flashNotification("Invalid issue status: " .. tostring(newStatus), "error")
    return false
  end
  local ok, err = pcall(object.update, { page = pageName, ref = pageName }, { status = newStatus })
  if not ok then
    editor.flashNotification("Failed to update issue status: " .. tostring(err), "error")
    return false
  end
  return true
end

--- Renders a status chip via `widgets.enumChip` styled from the `#issue` schema.
--- @param issueOrStatus table|string|nil
--- @return table
--- @see Library/silverbulletmd/Issues
function issues.statusChip(issueOrStatus)
  local raw = issueOrStatus
  if type(raw) == "table" then raw = raw.status end
  local status = (raw ~= nil and tostring(raw) ~= "") and tostring(raw) or nil
  local values = statusSchema().values
  local meta = status and values and values[status] or nil
  return widgets.enumChip(status or "unset", meta)
end

--- Renders a priority chip via `widgets.enumChip`, or `""` when unset.
--- @param issueOrPriority table|string|nil
--- @return table|string
--- @see Library/silverbulletmd/Issues
function issues.priorityChip(issueOrPriority)
  local raw = issueOrPriority
  if type(raw) == "table" then raw = raw.priority end
  if raw == nil or tostring(raw) == "" then return "" end
  local priority = tostring(raw)
  local values = (schema.property("issue", "priority") or {}).values
  return widgets.enumChip(priority, values and values[priority])
end

--- Renders an issue as a bullet item with status chip, clickable key, link, optional priority chip, assignees, and due date.
--- @param i issue
function templates.issueItem(i)
  i = i or {}
  local line = "* " .. issues.statusChip(i)
  local pageName = pageNameOf(i)
  if pageName and type(i.displayName) == "string" and string.trim(i.displayName) ~= "" then
    line = line .. " " .. widget.html(dom.a {
      class = "sb-issue-key",
      href = "/" .. js.window.encodeURI(pageName),
      ["data-ref"] = pageName,
      dom.text(issues.key(i)),
    })
  end
  line = line .. " " .. (markdown.link(i) or "")
  local prio = issues.priorityChip(i)
  if prio ~= "" then line = line .. " " .. prio end
  local meta = {}
  local assignees = table.concat(identity.list(i.assignee), " ")
  if assignees ~= "" then table.insert(meta, assignees) end
  if i.due ~= nil and tostring(i.due) ~= "" then table.insert(meta, "due " .. tostring(i.due)) end
  if #meta > 0 then
    line = line .. " " .. widget.html(dom.span { class = "sb-issue-meta", dom.text(table.concat(meta, " · ")) })
  end
  return line
end

local function issueRowNode(i)
  i = i or {}
  local children = { issues.statusChip(i).html }
  local pageName = pageNameOf(i)
  local title = type(i.displayName) == "string" and string.trim(i.displayName) or ""
  if pageName and title ~= "" then
    table.insert(children, dom.a {
      class = "sb-issue-key",
      href = "/" .. js.window.encodeURI(pageName),
      ["data-ref"] = pageName,
      dom.text(issues.key(i)),
    })
  end
  if pageName then
    table.insert(children, dom.a {
      class = "wiki-link sb-issue-title",
      href = "/" .. js.window.encodeURI(pageName),
      ["data-ref"] = pageName,
      dom.text(title ~= "" and title or pageName),
    })
  end
  local prio = issues.priorityChip(i)
  if prio ~= "" and type(prio) == "table" and prio.html then
    table.insert(children, prio.html)
  end
  local meta = {}
  local assignees = table.concat(identity.list(i.assignee), " ")
  if assignees ~= "" then table.insert(meta, assignees) end
  if i.due ~= nil and tostring(i.due) ~= "" then table.insert(meta, "due " .. tostring(i.due)) end
  if #meta > 0 then
    table.insert(children, dom.span { class = "sb-issue-meta", dom.text(table.concat(meta, " · ")) })
  end
  return dom.span { class = "sb-issue-row", table.unpack(children) }
end

--- Renders a drag-and-drop reorderable issue backlog persisted via each issue's `rank` frontmatter.
--- @param items? table[] optional list of `#issue` objects (defaults to open issues; sorted by the rank field, then `priorityOrder` and `name`)
--- @param opts? table optional `{ rankField?: string, empty?: string, readOnly?: boolean }`
--- @return table a block widget
--- @see Library/silverbulletmd/Issues
function issues.backlog(items, opts)
  opts = opts or {}
  local rankField = opts.rankField or "rank"
  if items == nil then
    items = query[[
      from i = index.pages("issue")
      where not i.done
      order by i.priorityOrder asc, i.name asc
    ]]
  end
  return widgets.orderableList {
    items = items,
    rankField = rankField,
    empty = opts.empty or "No open issues.",
    readOnly = opts.readOnly,
    render = issueRowNode,
  }
end

command.define {
  name = "Issue: New",
  icon = "circle-dot",
  requireMode = "rw",
  opensInput = true,
  run = function() issues.new() end,
}
```

## Styles
```space-style
a.sb-issue-key,
.sb-issue-key {
  font-family: var(--editor-monospace-font, monospace);
  font-size: 0.85em;
  color: var(--subtle-color);
  text-decoration: none;
}

a.sb-issue-key:hover {
  color: var(--root-color);
  text-decoration: underline;
}

.sb-issue-meta {
  font-size: 0.9em;
  color: var(--subtle-color);
}

.sb-issue-row {
  display: inline-flex;
  flex-wrap: wrap;
  /* Its parts mix fonts and sizes, so line up their text */
  align-items: baseline;
  gap: 6px;
  min-width: 0;
}
```
