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
| `status` | `open` \| `in-progress` \| `blocked` \| `done` \| `canceled` | Workflow state. A space can replace the statuses with its own workflow (see Configuration). |
| `priority` | `urgent` \| `high` \| `medium` \| `low` | Relative urgency. |
| `assignee` | `@name` list or string | One or more identities, e.g. `@sam` or `["@sam", "@alex"]`. Open issues (`not o.done`) automatically appear in the assignee's Mention Inbox. |
| `due` | `YYYY-MM-DD` date | Target due date. |
| `blockedBy` | list of `#issue` links | Issue pages blocking this one, e.g. `["[[Issues/ISS-00001]]"]`. |
| `rank` | number | Optional manual backlog rank (managed automatically by `issues.backlog()` and `issues.board()`). `Issue: New` ranks new issues at the top. |
| `done` | boolean (read-only) | Computed during indexing: `true` when `status` is marked `done = true` in the `#issue` schema (by default `done` or `canceled`), otherwise `false`. |
| `priorityOrder` | number (read-only) | Computed during indexing: `1` (`urgent`) through `4` (`low`), or `5` when unset. |
| `statusKind` | string (read-only) | Computed during indexing: the kind of `status` (`triage`, `backlog`, `unstarted`, `started`, `completed` or `canceled`), or unset for a status the workflow doesn't list. |
| `statusOrder` | number (read-only) | Computed during indexing: the position of `status` in the workflow, for sorting. |
| `labels` | list of labels | Any number of labels, e.g. `["Bug", "web"]`. When the workflow configures `labels`, values must be among them and show in their colors. |
| `parent` | `#issue` link | The issue this one is a sub-issue of, e.g. `"[[Issues/ISS-00001]]"`. |
| `project` | `#project` link | The project the issue belongs to (see Projects and milestones). |
| `milestone` | `#milestone` link | The project milestone the issue belongs to. |
| `estimate` | number | Size estimate, in whatever unit the team uses. |
| `startedAt`, `completedAt` | date-time | When work started and finished. `issues.setStatus` sets them when it moves an issue into a `started` or a done status (and clears `completedAt` when it reopens one); edits elsewhere, such as dragging a board card, leave them alone. |

# Projects and milestones
Group issues into projects, and projects into milestones, with two more tags. A project is a page tagged `#project`, by default under `Projects/` (config `issues.projectPrefix`); its milestones are pages tagged `#milestone` under the project's page. An issue joins them through its `project` and `milestone` attributes.

| `#project` attribute | Type | Notes |
| --- | --- | --- |
| `displayName` | string | Human-readable name. |
| `status` | `backlog` \| `planned` \| `in-progress` \| `paused` \| `completed` \| `canceled` | With kinds like issue statuses; replace them with `projectStatuses` in `issues.configure`. |
| `lead` | `@name` | Who leads the project. |
| `startDate`, `targetDate` | `YYYY-MM-DD` | When it starts and is due; the roadmap calendar draws the span. |
| `summary` | string | One line about the project. |
| `done` | boolean (read-only) | Whether `status` is a done status. |

| `#milestone` attribute | Type | Notes |
| --- | --- | --- |
| `displayName` | string | Human-readable name. |
| `project` | `#project` link | The project the milestone belongs to. |
| `targetDate` | `YYYY-MM-DD` | When it is due. |
| `sortOrder` | number | Order within the project. |

Every project page shows its status, lead and dates, each milestone with its done/total count, and the project's issues as a table, and every milestone page shows its project, progress and issues, in the **Project** view docked at the bottom of the page. Every issue page shows where it sits (its project, milestone and parent issues) as a one-line breadcrumb in the **Breadcrumb** view at the top of the page, and what hangs off it (its sub-issues and the issues blocking it or blocked by it) in the **Relations** view after its description. All three are views (`issues.project`, `issues.breadcrumb` and `issues.relations`), so you can move them or close them from their ⋯ menu, and the choice is remembered. The bottom views' `priority` of 10 puts them above Linked Mentions and Related Pages (on SilverBullet versions without view priorities they appear below them). List all projects with their progress in a table with `${issues.projects()}`.

# Configuration
Configure the library in a `space-lua` block on your [[Library/Config]] page (or in Configuration → Issues):

* `issues.projectPrefix` — page-name prefix for project pages (default `"Projects/"`).
* `issues.prefix` — page-name prefix placed before the auto-incrementing issue number (default `"Issues/ISS-"`).
* `issues.pad` — minimum number of zero-padded digits in generated issue numbers (default `5`, e.g. `Issues/ISS-00001`; set `0` for no padding).

```lua
config.set("issues.prefix", "Issues/ENG-")
```

## Workflow: statuses, kinds and priorities
Every status has a **kind**, the same model Linear uses: `triage`, `backlog`, `unstarted`, `started`, `completed` or `canceled`. The kind decides what a status means to the library: statuses of kind `completed` or `canceled` are done, new issues start in the first `unstarted` status, and boards collapse lanes by kind. The default workflow is `open` (unstarted), `in-progress` (started), `blocked` (started), `done` (completed) and `canceled` (canceled).

To use your own workflow, call `issues.configure` from a `space-lua` block on [[Library/Config]]. It replaces the `#issue` schema, so give the whole list of statuses in workflow order, each with its kind and optionally an icon and color:

```lua
issues.configure {
  statuses = {
    { value = "backlog", kind = "backlog", icon = "circle-dashed", color = "#94a3b8" },
    { value = "todo", kind = "unstarted", icon = "circle", color = "#64748b" },
    { value = "in-review", kind = "started", icon = "eye", color = "#d97706" },
    { value = "shipped", kind = "completed", icon = "circle-check", color = "#16a34a" },
    { value = "dropped", kind = "canceled", icon = "circle-x", color = "#64748b" },
  },
  priorities = { { value = "p1", color = "#ef4444" }, { value = "p2" }, { value = "p3" } },
  properties = { estimate = schema.number() },
}
```

All keys are optional: leave out `priorities` to keep urgent/high/medium/low, and use `properties` to add your own attributes to the `#issue` schema. A status may set `done` itself to override its kind. Calling `issues.configure(nil)` restores the defaults.

# Commands
* **`Issue: New`** — prompts for a human-readable title, auto-generates the next issue page name (e.g. `Issues/ISS-00001`), sets `displayName` and the initial status (`issues.defaultStatus()`), and opens the new page.

# Query recipes
Paste any of these live queries onto a project or overview page. `templates.issueItem` is also offered automatically in the Workbench Query Editor when querying `#issue`.

## Reorderable backlog
The backlog is a table: edit status, title and assignee in place, filter by status or assignee, and drag rows to prioritize. Reordering writes directly to each issue's `rank` frontmatter attribute:

```markdown
${issues.backlog()}
```

You can also pass any filtered query, e.g. `${issues.backlog(query[[from i = index.pages("issue") where i.status == "open"]])}`.

## Kanban board
Display issues grouped into columns by `status`, in workflow order. Lanes of kind `completed` and `canceled` start collapsed, and so do `triage` and `backlog` lanes when the workflow also has `started` statuses, so the board opens on the work in progress. Drag cards between columns or within a column to update `status` and `rank`, edit priority, assignee, or due date inline, and click `+` to create a new issue in that column:

```markdown
${issues.board()}
```

You can also pass any filtered query, e.g. `${issues.board(query[[from i = index.pages("issue") where identity.includes(i.assignee, "sam")]])}`.

## Roadmap calendar
Projects from start to target date, milestones on their target date, and issues on their due date, with undated projects in the Undated tray:

```markdown
${issues.calendar()}
```

For what shipped recently, `${issues.calendar(nil, { mode = "shipped" })}` shows each done issue from when it started to when it was completed.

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
* `issues.configure(cfg?)` — sets this space's workflow and redefines the `#issue` tag; see Workflow above. `nil` restores the defaults.
* `issues.statuses()` — allowed status names from the `#issue` schema, in workflow order.
* `issues.statusKind(status)` — the kind of a status, or `nil` when the workflow doesn't list it.
* `issues.statusesOfKind(kind)` — the statuses of one kind, in workflow order.
* `issues.derive(issue)` — sets the computed `statusKind`, `statusOrder`, `done` and `priorityOrder` attributes (the `#issue` transform).
* `issues.defaultStatus()` — first status of kind `unstarted`, else the first that isn't done (fallback `"open"`).
* `issues.closedStatus()` — first status of kind `completed`, else the first done one (fallback `"done"`).
* `issues.nextName(prefix?)` — next unused numbered page name via `space.nextNumberedPageName` using `issues.prefix` and `issues.pad`.
* `issues.new(title?, opts?)` — creates and opens a new `#issue` page (prompting for a title when omitted; `opts` accepts `prefix`, `name`, `status`, `attributes` (extra frontmatter, such as a `project` link), and `navigate = false` to stay on the current page).
* `issues.key(pageOrIssue)` — leaf segment of an issue's page name (e.g. `"ISS-00001"` from `"Issues/ISS-00001"`).
* `issues.statusChip(issueOrStatus)` — inline `widgets.enumChip` styled from the `#issue` schema's `status.values` (or neutral `unset` when missing).
* `issues.priorityChip(issueOrPriority)` — inline `widgets.enumChip` styled from `priority.values`, or `""` when unset.
* `issues.delete(pageOrIssue)` — deletes an issue page after asking to confirm; returns `true` when deleted.
* `issues.setStatus(pageOrIssue, newStatus)` — validates `newStatus` against the `#issue` schema, updates the page's `status` frontmatter and stamps `startedAt`/`completedAt` as described above.
* `issues.boardColumns()` — the board's default columns: each status in workflow order with `collapsed` set by kind, as described under Kanban board.
* `issues.backlog(items?, opts?)` — issue table backed by `widgets.table` (defaults to issues that aren't done or in triage): status and assignee are editable and filterable, Priority, Labels, Project and Milestone columns appear when some row has a value for them (`opts.hide` leaves any of them out by attribute name), the title is editable, and rows move by dragging the ⋯ at their start or from its menu, saved in each issue's `rank` attribute (defaults to open `#issue` pages; sorted by `rank`, then `priorityOrder` and `name`). `opts.actions` puts per-row actions in that ⋯ menu instead of the move items, as for `widgets.table`; `opts.limit` sets how many rows show before "Show more" (default 200, `false` for all); `opts.stateKey` keeps two tables on one page apart. The Add row at its end creates a new untitled issue at the top, with its Name editor open, without leaving the page; `opts.attributes` is frontmatter it gets, such as `{ project = "[[Projects/Garden]]" }`.
* `issues.board(items?, opts?)` — Kanban board backed by `widgets.board` grouped by `status` (defaults to all `#issue` pages ordered by `priorityOrder` and `name`, with `done` statuses collapsed). Shows the clickable issue key, clickable title, editable `priority`, `assignee`, and `due` fields, and `labels` and `project` when some card has them; dragging updates `status` and `rank`, the title is editable in place, each card's `⋯` menu ends with Delete (after confirming), and `+` creates a new untitled issue at the top of that column with its title editor open, without leaving the page. Accepts `opts` (`columns`, `rankAttribute`, `empty`, `readOnly`, `actions` (listed before Delete), `stateKey`, `laneLimit`: cards per column before "Show more", default 50, `false` for all).
* `issues.refName(value)` — the page name a wiki-link value points to (`"[[Projects/A|A]]"` gives `"Projects/A"`).
* `issues.progress(name, attr)` — `{ done, total }` issues whose `project` (or `milestone`, per `attr`) points to the page `name`.
* `issues.calendar(items?, opts?)` — `widgets.calendar` of the roadmap (default: projects from `startDate` to `targetDate`, milestones and issues on their target or due date, undated projects in the tray) or, with `opts.mode = "shipped"`, of done issues from `startedAt` to `completedAt` (read-only unless `opts.readOnly = false`). Also takes `stateKey`, `initialDate` and `readOnly`.
* `issues.projects(items?, opts?)` — `#project` pages as a filterable, sortable `widgets.table` with status, lead, target date and progress (`opts`: `empty`, `readOnly`, `stateKey`).
* `issues.projectView(project?)` — a project page's header, milestones with progress, and issue table (defaults to the current page); shown on project pages by the `issues.project` view.
* `issues.milestoneView(milestone?)` — a milestone page's project, progress and issue table (defaults to the current page); shown on milestone pages by the `issues.project` view.
* `issues.breadcrumb(page?)` — an issue page's project › milestone › parent issues, outermost first, as links; `""` when it has none (defaults to the page the expression is on); shown on issue pages by the `issues.breadcrumb` view.
* `issues.relations(page?)` — an issue page's sub-issues (with how many are done), blocked-by and blocks; rows without entries are left out, and `""` when there are none (defaults to the page the expression is on); shown on issue pages by the `issues.relations` view.
* `issues.labels(issue)` — the issue's labels as a list (also when `labels` holds one label as text).
* `issues.labelChips(issue)` — the labels as inline chips in their configured colors, or `""` when none.
* `templates.issueItem(i)` — bullet-list query template for `#issue` objects (status, key, title, priority, labels, assignees, due date).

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
    projectPrefix = {
      type = "string",
      default = "Projects/",
      description = "Page-name prefix for project pages; a project's milestones live under its page.",
      ui = { category = "Issues", label = "Project page prefix", priority = 5 },
    },
  },
  additionalProperties = false,
})

issues = issues or {}

-- The status kinds a workflow is made of, as in Linear: what a status means
-- for boards, backlogs and `done`, whatever the space calls it
issues.kinds = { "triage", "backlog", "unstarted", "started", "completed", "canceled" }

issues.defaults = {
  statuses = {
    { value = "open", kind = "unstarted", icon = "circle-dot", color = "#3b82f6" },
    { value = "in-progress", kind = "started", icon = "circle-play", color = "#8b5cf6" },
    { value = "blocked", kind = "started", icon = "ban", color = "#ef4444" },
    { value = "done", kind = "completed", icon = "circle-check", color = "#16a34a" },
    { value = "canceled", kind = "canceled", icon = "circle-x", color = "#64748b" },
  },
  priorities = {
    { value = "urgent", icon = "flame", color = "#ef4444" },
    { value = "high", icon = "arrow-up", color = "#d97706" },
    { value = "medium", icon = "minus", color = "#3b82f6" },
    { value = "low", icon = "arrow-down", color = "#64748b" },
  },
  projectStatuses = {
    { value = "backlog", kind = "backlog", icon = "circle-dashed", color = "#94a3b8" },
    { value = "planned", kind = "unstarted", icon = "circle", color = "#64748b" },
    { value = "in-progress", kind = "started", icon = "circle-play", color = "#d97706" },
    { value = "paused", kind = "backlog", icon = "circle-pause", color = "#94a3b8" },
    { value = "completed", kind = "completed", icon = "circle-check", color = "#16a34a" },
    { value = "canceled", kind = "canceled", icon = "circle-x", color = "#64748b" },
  },
}

-- A `schema.enum` from value specs; a status of kind completed or canceled is
-- done unless it says otherwise
local function enumOf(list)
  local entries = {}
  for _, spec in ipairs(list) do
    local entry = {}
    for k, v in pairs(spec) do entry[k] = v end
    if entry.done == nil and (entry.kind == "completed" or entry.kind == "canceled") then
      entry.done = true
    end
    table.insert(entries, entry)
  end
  return schema.enum(entries)
end

-- The `#issue` schema for a configuration (see `issues.configure`)
local function issueSchema(cfg)
  local properties = {
    displayName = schema.nullable("string"),
    status = enumOf(cfg.statuses or issues.defaults.statuses),
    priority = enumOf(cfg.priorities or issues.defaults.priorities),
    assignee = schema.identities {
      mention = function(o) return not o.done end,
    },
    due = schema.date(),
    blockedBy = schema.array(schema.ref("issue")),
    rank = schema.number(),
    done = { type = "boolean", readOnly = true },
    priorityOrder = { type = "number", readOnly = true },
    statusKind = { type = "string", readOnly = true },
    statusOrder = { type = "number", readOnly = true },
    labels = schema.array(cfg.labels and enumOf(cfg.labels) or "string"),
    parent = schema.ref("issue"),
    project = schema.ref("project"),
    milestone = schema.ref("milestone"),
    estimate = schema.number(),
    startedAt = schema.dateTime({ allowDate = true }),
    completedAt = schema.dateTime({ allowDate = true }),
  }
  for name, prop in pairs(cfg.properties or {}) do properties[name] = prop end
  return { type = "object", properties = properties }
end

--- Returns the kind (`triage`, `backlog`, `unstarted`, `started`, `completed` or `canceled`) of an issue status, or nil for a status the `#issue` schema doesn't list.
--- @param status string
--- @return string?
--- @see Library/silverbulletmd/Issues
function issues.statusKind(status)
  local values = (schema.property("issue", "status") or {}).values
  local meta = type(values) == "table" and status ~= nil and values[status] or nil
  return type(meta) == "table" and meta.kind or nil
end

--- Returns the statuses of one kind, in workflow order.
--- @param kind string
--- @return string[]
--- @see Library/silverbulletmd/Issues
function issues.statusesOfKind(kind)
  local result = {}
  for _, status in ipairs((schema.property("issue", "status") or {}).enum or {}) do
    if issues.statusKind(status) == kind then table.insert(result, status) end
  end
  return result
end

--- Sets an issue's computed attributes: `statusKind`, `statusOrder` (position in the workflow), `done` and `priorityOrder`. The `#issue` tag's transform runs it on every indexed issue.
--- @param o table an issue object
--- @return table the same object
--- @see Library/silverbulletmd/Issues
function issues.derive(o)
  local st = schema.property("issue", "status") or {}
  local meta = type(st.values) == "table" and o.status ~= nil and st.values[o.status] or nil
  o.statusKind = type(meta) == "table" and meta.kind or nil
  o.done = type(meta) == "table" and meta.done == true
  if type(o.labels) == "string" then o.labels = { o.labels } end
  local statuses = st.enum or {}
  o.statusOrder = #statuses + 1
  for idx, candidate in ipairs(statuses) do
    if candidate == o.status then o.statusOrder = idx; break end
  end
  local priorities = (schema.property("issue", "priority") or {}).enum or {}
  o.priorityOrder = #priorities + 1
  for idx, candidate in ipairs(priorities) do
    if candidate == o.priority then o.priorityOrder = idx; break end
  end
  return o
end

local function defineTags()
  local cfg = issues.config or {}
  tag.define {
    name = "issue",
    icon = "circle-dot",
    schema = issueSchema(cfg),
    transform = function(o) return issues.derive(o) end,
  }
  tag.define {
    name = "project",
    icon = "folder-kanban",
    schema = {
      type = "object",
      properties = {
        displayName = schema.nullable("string"),
        status = enumOf(cfg.projectStatuses or issues.defaults.projectStatuses),
        lead = schema.identities(),
        startDate = schema.date(),
        targetDate = schema.date(),
        summary = schema.nullable("string"),
        done = { type = "boolean", readOnly = true },
      },
    },
    transform = function(o)
      local values = (schema.property("project", "status") or {}).values
      local meta = type(values) == "table" and o.status ~= nil and values[o.status] or nil
      o.done = type(meta) == "table" and meta.done == true
      return o
    end,
  }
  tag.define {
    name = "milestone",
    icon = "flag",
    schema = {
      type = "object",
      properties = {
        displayName = schema.nullable("string"),
        project = schema.ref("project"),
        targetDate = schema.date(),
        sortOrder = schema.number(),
      },
    },
  }
end

--- Configures the workflow for this space and redefines the `#issue`, `#project` and `#milestone` tags: `cfg = { statuses?, priorities?, labels?, projectStatuses?, properties? }`. `statuses`, `priorities`, `labels` and `projectStatuses` are lists of `{ value, kind?, icon?, color?, done? }` (a status's `kind` is one of `issues.kinds`); `properties` adds attributes to the `#issue` schema. `nil` restores the defaults.
--- @param cfg? table
--- @see Library/silverbulletmd/Issues
function issues.configure(cfg)
  issues.config = cfg
  defineTags()
end

defineTags()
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

--- Returns the initial status for new issues: the first status of kind `unstarted`, else the first that isn't done.
--- @return string
--- @see Library/silverbulletmd/Issues
function issues.defaultStatus()
  local unstarted = issues.statusesOfKind("unstarted")[1]
  if unstarted then return unstarted end
  local list = issues.statuses()
  for _, status in ipairs(list) do
    if not isDoneStatus(status) then return status end
  end
  return list[1] or "open"
end

--- Returns the status that closes an issue: the first status of kind `completed`, else the first done one.
--- @return string
--- @see Library/silverbulletmd/Issues
function issues.closedStatus()
  local completed = issues.statusesOfKind("completed")[1]
  if completed then return completed end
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

local function validateStatus(status)
  local allowed = issues.statuses()
  if type(status) ~= "string" or status == "" or (#allowed > 0 and not table.includes(allowed, status)) then
    editor.flashNotification("Invalid issue status: " .. tostring(status), "error")
    return false
  end
  return true
end

--- Creates a new `#issue` page with an auto-incremented name and optional `displayName`.
--- @param title? string human-readable title (`displayName`); prompts interactively when omitted
--- @param opts? table `{ prefix?: string, name?: string, status?: string, attributes?: table, navigate?: boolean }`; `attributes` adds frontmatter, such as `{ project = "[[Projects/Garden]]" }`
--- @return string? created page name, or nil if canceled or failed
--- @see Library/silverbulletmd/Issues
function issues.new(title, opts)
  opts = opts or {}
  local status = opts.status
  if status ~= nil then
    if not validateStatus(status) then return nil end
  else
    status = issues.defaultStatus()
  end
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
  local attrs = {}
  for k, v in pairs(opts.attributes or {}) do attrs[k] = v end
  attrs.tags = "issue"
  attrs.status = status
  if title ~= "" then attrs.displayName = title end
  -- Ranked at the top, where it shows in a backlog or board column of any
  -- length; unranked, it would sort after every ranked issue (rank 0 when
  -- none has one yet still puts it first)
  local ranked = query[[
    from i = index.pages("issue")
    where type(i.rank) == "number"
    order by i.rank asc
    limit 1
  ]]
  local first = ranked[1]
  attrs.rank = first and (math.floor(first.rank) - 1000) or 0
  local ok, err = pcall(object.createPage, pageName, attrs, "")
  if not ok then
    editor.flashNotification("Failed to create issue: " .. tostring(err), "error")
    return nil
  end
  if opts.navigate ~= false then editor.navigate(pageName) end
  return pageName
end

--- Deletes an issue page after asking to confirm.
--- @param pageOrIssue string|table page name or `#issue` object
--- @return boolean true when the page was deleted
--- @see Library/silverbulletmd/Issues
function issues.delete(pageOrIssue)
  local pageName = pageNameOf(pageOrIssue)
  if not pageName then
    editor.flashNotification("Invalid issue target.", "error")
    return false
  end
  local label = issues.key(pageOrIssue)
  local title = type(pageOrIssue) == "table" and pageOrIssue.displayName
  if title ~= nil and tostring(title) ~= "" then label = label .. " (" .. tostring(title) .. ")" end
  if not editor.confirm("Delete issue " .. label .. "? This deletes its page.", { destructive = true }) then
    return false
  end
  local ok, err = pcall(space.deletePage, pageName)
  if not ok then
    editor.flashNotification("Failed to delete issue: " .. tostring(err), "error")
    return false
  end
  return true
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
  if not validateStatus(newStatus) then return false end
  -- Stamp when work started and finished, as far as this write can tell
  local patch, remove = { status = newStatus }, {}
  local kind = issues.statusKind(newStatus)
  local meta = index.extractFrontmatter(space.readPage(pageName)).frontmatter or {}
  local now = date.fromParts(date.parse(date.now()))
  if kind == "started" and meta.startedAt == nil then patch.startedAt = now end
  if kind == "completed" or kind == "canceled" then
    if meta.completedAt == nil then patch.completedAt = now end
  elseif meta.completedAt ~= nil then
    table.insert(remove, "completedAt")
  end
  -- Pass `remove` only when it has names: an empty list reaches the API as an
  -- object, and a nil options argument as null, and both fail
  local target = { page = pageName, ref = pageName }
  local ok, err
  if #remove > 0 then
    ok, err = pcall(object.update, target, patch, { remove = remove })
  else
    ok, err = pcall(object.update, target, patch)
  end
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

--- Returns an issue's labels as a list, also when `labels` holds a single label as text.
--- @param issue table
--- @return string[]
--- @see Library/silverbulletmd/Issues
function issues.labels(issue)
  local raw = type(issue) == "table" and issue.labels or nil
  if type(raw) == "string" then return raw ~= "" and { raw } or {} end
  if type(raw) ~= "table" then return {} end
  local result = {}
  for _, label in ipairs(raw) do table.insert(result, tostring(label)) end
  return result
end

--- Renders an issue's labels as inline chips styled from the configured label colors, or `""` when it has none.
--- @param issue table
--- @return table|string
--- @see Library/silverbulletmd/Issues
function issues.labelChips(issue)
  local labels = issues.labels(issue)
  if #labels == 0 then return "" end
  local items = (schema.property("issue", "labels") or {}).items or {}
  local result = ""
  for idx, label in ipairs(labels) do
    local chip = widgets.enumChip(label, items.values and items.values[label])
    result = idx == 1 and ("" .. chip) or (result .. " " .. chip)
  end
  return result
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
  local labels = issues.labelChips(i)
  if labels ~= "" then line = line .. " " .. labels end
  local meta = {}
  local assignees = table.concat(identity.list(i.assignee), " ")
  if assignees ~= "" then table.insert(meta, assignees) end
  if i.due ~= nil and tostring(i.due) ~= "" then table.insert(meta, "due " .. tostring(i.due)) end
  if #meta > 0 then
    line = line .. " " .. widget.html(dom.span { class = "sb-issue-meta", dom.text(table.concat(meta, " · ")) })
  end
  return line
end

--- Returns the board's default columns: every status in workflow order, collapsed when its kind is `completed` or `canceled`, or `triage` or `backlog` when the workflow also has `started` statuses (so the board opens on the work in progress).
--- @return table[] `{ value, collapsed }` column specs for `widgets.board`
--- @see Library/silverbulletmd/Issues
function issues.boardColumns()
  local hasStarted = #issues.statusesOfKind("started") > 0
  local columns = {}
  for _, status in ipairs(issues.statuses()) do
    local kind = issues.statusKind(status)
    local collapsed = isDoneStatus(status)
      or (hasStarted and (kind == "triage" or kind == "backlog"))
    table.insert(columns, { value = status, collapsed = collapsed })
  end
  return columns
end

-- Whether any item has a value for an attribute
local function anyHas(items, attr)
  for _, item in ipairs(items or {}) do
    local v = item[attr]
    if v ~= nil and v ~= "" and not (type(v) == "table" and #v == 0) then return true end
  end
  return false
end

-- An issue's labels as chips, for table cells and board fields
local function labelNodes(obj)
  local items = (schema.property("issue", "labels") or {}).items or {}
  local chips = {}
  for _, label in ipairs(issues.labels(obj)) do
    table.insert(chips, widgets.enumChip(label, items.values and items.values[label]))
  end
  return dom.span { class = "sb-issue-labels", chips }
end

-- Renders an issue's project as a link showing the project's name; built once per widget
-- Renders a link attribute as a link labeled with the target's displayName
local function refRenderer(tag, attr, class)
  local names = {}
  for _, p in ipairs(query[[from p = index.pages(tag)]]) do
    names[p.name] = p.displayName
  end
  return function(obj)
    local name = issues.refName(obj[attr])
    if not name then return "" end
    local label = names[name] or name:match("([^/]+)$") or name
    label = tostring(label)
    return dom.a { class = class and ("wiki-link " .. class) or "wiki-link", title = class and label or nil, ["data-ref"] = name, dom.text(label) }
  end
end

local function projectRenderer() return refRenderer("project", "project") end

-- The issue's title (its page name until it has one), linking to its page
local function issueTitleLink(obj)
  local pageName = pageNameOf(obj)
  if not pageName then return "" end
  local title = obj.displayName
  if title == nil or tostring(title) == "" then title = pageName end
  return dom.a { class = "wiki-link", ["data-ref"] = pageName, dom.text(tostring(title)) }
end

local function issueKeyLink(obj)
  local pageName = pageNameOf(obj)
  if not pageName then return "" end
  return dom.a {
    class = "sb-issue-key",
    href = "/" .. js.window.encodeURI(pageName),
    ["data-ref"] = pageName,
    dom.text(issues.key(obj)),
  }
end

--- Renders the issue backlog as a `widgets.table` with inline editing, filtering and drag-to-reorder; the order is persisted via each issue's `rank` frontmatter.
--- @param items? table[] optional list of `#issue` objects (defaults to open issues; sorted by the rank field, then `priorityOrder` and `name`)
--- @param opts? table optional `{ rankAttribute?: string, empty?: string, readOnly?: boolean, actions?: table[], limit?: number|false, stateKey?: string, hide?: string[], attributes?: table }`; `hide` leaves out optional columns by attribute (`priority`, `labels`, `project`, `milestone`), `attributes` is frontmatter for issues added from the table; `actions` is passed to `widgets.table` unchanged (per-row `{ label, run(issue), icon?, when?, requireMode? }`, none by default)
--- @return table a block widget
--- @see Library/silverbulletmd/Issues
function issues.backlog(items, opts)
  opts = opts or {}
  if opts.rankField ~= nil then
    return widget.htmlBlock(dom.div {
      class = "sb-table-error",
      dom.text("issues.backlog: rankField is now rankAttribute"),
    })
  end
  local rankAttribute = opts.rankAttribute or "rank"
  if items == nil then
    items = query[[
      from i = index.pages("issue")
      where not i.done and i.statusKind ~= "triage"
      order by i.priorityOrder asc, i.name asc
    ]]
  end
  local columns = {
      {
        label = "Key",
        value = function(obj) return issues.key(obj) end,
        sortable = true,
        -- The value is the plain key; render keeps it a link to the issue page
        render = issueKeyLink,
      },
      { label = "Status",
        attribute = "status",
        editable = true,
        filter = true },
      {
        label = "Name",
        attribute = "displayName",
        filter = true,
        editable = true,
        -- An issue without a title shows its page name; editing still sets displayName
        render = function(obj)
          local title = obj.displayName
          if title ~= nil and tostring(title) ~= "" then return tostring(title) end
          return pageNameOf(obj) or ""
        end,
      },
      { label = "Assignee", 
        attribute = "assignee",
        editable = true,
        filter = true },
  }
  -- Optional columns show only when some row has a value for them
  local hidden = {}
  for _, attr in ipairs(opts.hide or {}) do hidden[attr] = true end
  local function optional(attr) return not hidden[attr] and anyHas(items, attr) end
  if optional("priority") then
    table.insert(columns, { label = "Priority", attribute = "priority", editable = true, filter = true, sortable = true })
  end
  if optional("labels") then
    table.insert(columns, { label = "Labels", attribute = "labels", filter = true, render = labelNodes })
  end
  if optional("project") then
    table.insert(columns, { label = "Project", attribute = "project", filter = true, render = projectRenderer() })
  end
  if optional("milestone") then
    table.insert(columns, { label = "Milestone", attribute = "milestone", filter = true, render = refRenderer("milestone", "milestone", "sb-issue-truncate") })
  end
  return widgets.table(items, {
    tag = "issue",
    columns = columns,
    reorder = { attribute = rankAttribute },
    empty = opts.empty or "No open issues.",
    readOnly = opts.readOnly,
    actions = opts.actions,
    limit = opts.limit,
    stateKey = opts.stateKey,
    -- Creates the issue untitled, in place: the table opens its Name editor
    onAdd = not opts.readOnly and function()
      return issues.new("", { navigate = false, attributes = opts.attributes })
    end or nil,
  })
end

-- A board card's ⋯ actions: `extra` (the caller's), then Delete, which the
-- board lists at the bottom
local function cardActions(extra)
  local actions = {}
  for _, action in ipairs(extra or {}) do actions[#actions + 1] = action end
  actions[#actions + 1] = {
    label = "Delete",
    icon = "trash",
    requireMode = "rw",
    destructive = true,
    run = function(issue) issues.delete(issue) end,
  }
  return actions
end

--- Renders issues as a `widgets.board` Kanban board grouped by status, with drag-and-drop, inline editing, collapsed done lanes, and `+ Add` hooks.
--- @param items? table[] optional list of `#issue` objects (defaults to all issues ordered by `priorityOrder` and `name`)
--- @param opts? table optional `{ columns?: table[], rankAttribute?: string, empty?: string, readOnly?: boolean, actions?: table[], stateKey?: string, laneLimit?: number|false }`
--- @return table a block widget
function issues.board(items, opts)
  opts = opts or {}
  local rankAttribute = opts.rankAttribute or "rank"
  if items == nil then
    items = query[[
      from i = index.pages("issue")
      order by i.priorityOrder asc, i.name asc
    ]]
  end
  local columns = opts.columns
  if columns == nil and #issues.statuses() > 0 then columns = issues.boardColumns() end
  local fields = {
    { label = "Priority", attribute = "priority", editable = true },
    { label = "Assignee", attribute = "assignee", editable = true },
    { label = "Due", attribute = "due", editable = true },
  }
  if anyHas(items, "labels") then
    table.insert(fields, { label = "Labels", attribute = "labels", render = labelNodes })
  end
  if anyHas(items, "project") then
    table.insert(fields, { label = "Project", attribute = "project", render = projectRenderer() })
  end
  return widgets.board(items, {
    tag = "issue",
    groupBy = "status",
    columns = columns,
    subtitle = issueKeyLink,
    -- Editable, so a card added with + opens with its title being typed
    title = { attribute = "displayName", editable = true, render = issueTitleLink },
    fields = fields,
    reorder = { attribute = rankAttribute },
    -- Creates the issue untitled, in place: the board opens its title editor
    onAdd = not opts.readOnly and function(status)
      return issues.new("", { status = status, navigate = false })
    end or nil,
    empty = opts.empty or "No issues.",
    readOnly = opts.readOnly,
    -- The caller's actions first, then Delete
    actions = cardActions(opts.actions),
    stateKey = opts.stateKey,
    laneLimit = opts.laneLimit,
  })
end

local function hasTag(obj, name)
  return type(obj.tags) == "table" and table.includes(obj.tags, name)
end

-- The color of an object's status, from its own tag's schema
local function statusColor(obj, tagName)
  local values = (schema.property(tagName, "status") or {}).values or {}
  local meta = obj.status ~= nil and values[obj.status] or nil
  return type(meta) == "table" and meta.color or nil
end

--- Renders issues, projects and milestones on a `widgets.calendar`. The default `roadmap` mode shows projects from `startDate` to `targetDate` (or on `targetDate` alone), milestones on `targetDate` and issues on `due`, with undated projects in the Undated tray. The `shipped` mode shows done work: each issue that has `completedAt`, from `startedAt` (when known) to `completedAt`, read-only by default.
--- @param items? table[] objects to show (default: everything the mode shows)
--- @param opts? table `{ mode?: "roadmap"|"shipped", stateKey?, initialDate?, readOnly? }`
--- @return table a block widget
--- @see Library/silverbulletmd/Issues
function issues.calendar(items, opts)
  opts = opts or {}
  if opts.mode == "shipped" then
    if items == nil then
      items = query[[from i = index.pages("issue") where i.completedAt ~= nil order by i.completedAt desc]]
    end
    return widgets.calendar(items, {
      tag = "issue",
      start = function(o) return o.startedAt or o.completedAt end,
      endDate = { value = function(o) return o.completedAt end },
      colorBy = "status",
      views = { "month", "week" },
      undated = false,
      readOnly = opts.readOnly == nil or opts.readOnly,
      stateKey = opts.stateKey or "issues-shipped",
      initialDate = opts.initialDate,
      empty = "Nothing shipped yet.",
    })
  end
  if items == nil then
    items = {}
    for _, p in ipairs(query[[from p = index.pages("project")]]) do table.insert(items, p) end
    for _, m in ipairs(query[[from m = index.pages("milestone")]]) do table.insert(items, m) end
    for _, i in ipairs(query[[from i = index.pages("issue") where i.due ~= nil]]) do table.insert(items, i) end
  end
  return widgets.calendar(items, {
    start = function(o)
      if hasTag(o, "project") then return o.startDate or o.targetDate end
      if hasTag(o, "milestone") then return o.targetDate end
      return o.due
    end,
    endDate = { value = function(o)
      if hasTag(o, "project") and o.startDate and o.targetDate then return o.targetDate end
      return nil
    end },
    colorBy = function(o)
      if hasTag(o, "project") then return statusColor(o, "project") end
      if hasTag(o, "milestone") then return "#d97706" end
      return statusColor(o, "issue")
    end,
    views = { "month", "week" },
    undated = true,
    readOnly = opts.readOnly,
    stateKey = opts.stateKey or "issues-roadmap",
    initialDate = opts.initialDate,
    empty = "No projects, milestones or due dates yet.",
  })
end

command.define {
  name = "Issue: New",
  icon = "circle-dot",
  requireMode = "rw",
  opensInput = true,
  run = function() issues.new() end,
}
```

## Projects, milestones and relations
```space-lua
-- priority: 9
issues = issues or {}

--- Returns the page name a wiki-link value points to (`"[[Projects/A|A]]"` gives `"Projects/A"`), or nil when the value isn't text.
--- @param value any
--- @return string?
--- @see Library/silverbulletmd/Issues
function issues.refName(value)
  if type(value) ~= "string" or value == "" then return nil end
  local inner = value:match("^%[%[(.-)%]%]$") or value
  return inner:match("^([^|]*)") or inner
end

-- The page a widget is being rendered on: the page holding the expression,
-- which needn't be the page open in the editor
local function renderingPage()
  local current = _CTX and _CTX.currentPage
  if type(current) == "table" and type(current.name) == "string" then return current.name end
  return editor.getCurrentPage()
end

local function pageLink(pageName, title)
  if title == nil or tostring(title) == "" then title = pageName:match("[^/]+$") or pageName end
  return dom.a {
    class = "wiki-link",
    href = "/" .. js.window.encodeURI(pageName),
    ["data-ref"] = pageName,
    dom.text(tostring(title)),
  }
end

-- Done and total issue counts per page that issues point to with `attr`
local function progressByTarget(attr)
  local counts = {}
  for _, i in ipairs(query[[from i = index.pages("issue")]]) do
    local target = issues.refName(i[attr])
    if target then
      local c = counts[target] or { done = 0, total = 0 }
      c.total = c.total + 1
      if i.done then c.done = c.done + 1 end
      counts[target] = c
    end
  end
  return counts
end

--- Counts the done and total issues whose `project` (or `milestone`) points to a page.
--- @param name string the project or milestone page name
--- @param attr string `"project"` or `"milestone"`
--- @return table `{ done, total }`
--- @see Library/silverbulletmd/Issues
function issues.progress(name, attr)
  return progressByTarget(attr)[name] or { done = 0, total = 0 }
end

local function progressText(c)
  return tostring(c.done) .. " / " .. tostring(c.total)
end

--- Renders the `#project` pages as a `widgets.table`: project, status, lead, target date and issue progress, filterable and sortable.
--- @param items? table[] `#project` pages (default: all, by target date)
--- @param opts? table `{ empty?, readOnly?, stateKey? }`
--- @return table a block widget
--- @see Library/silverbulletmd/Issues
function issues.projects(items, opts)
  opts = opts or {}
  if items == nil then
    items = query[[from p = index.pages("project") order by p.targetDate asc, p.name asc]]
  end
  local counts = progressByTarget("project")
  local function countsOf(p) return counts[p.name] or { done = 0, total = 0 } end
  return widgets.table(items, {
    tag = "project",
    columns = {
      { label = "Project", value = function(p) return p.displayName or p.name end, sortable = true,
        render = function(p) return pageLink(p.name, p.displayName) end },
      { label = "Status", attribute = "status", filter = true, sortable = true },
      { label = "Lead", attribute = "lead", filter = true },
      { label = "Target", attribute = "targetDate", sortable = true },
      { label = "Progress", sortable = true, type = "number",
        value = function(p)
          local c = countsOf(p)
          return c.total > 0 and c.done / c.total or 0
        end,
        render = function(p) return progressText(countsOf(p)) end },
    },
    empty = opts.empty or "No projects.",
    readOnly = opts.readOnly,
    stateKey = opts.stateKey,
  })
end

--- Renders a project page: its status, lead and dates, its milestones with progress, then its issues as a table.
--- @param project? string|table the project page or its name (default: the current page)
--- @return table a block widget
--- @see Library/silverbulletmd/Issues
function issues.projectView(project)
  local name = type(project) == "table" and project.name or project or renderingPage()
  local p = (query[[from p = index.pages("project") where p.name == name]])[1] or { name = name }
  local statusValues = (schema.property("project", "status") or {}).values or {}
  local facts = {}
  if p.status then table.insert(facts, widgets.enumChip(p.status, statusValues[p.status])) end
  local lead = table.concat(identity.list(p.lead), " ")
  if lead ~= "" then table.insert(facts, dom.span { class = "sb-issue-meta", dom.text("Lead " .. lead) }) end
  if p.startDate or p.targetDate then
    local dates = (p.startDate and tostring(p.startDate) or "") .. " → " .. (p.targetDate and tostring(p.targetDate) or "")
    table.insert(facts, dom.span { class = "sb-issue-meta", dom.text(dates) })
  end
  local counts = progressByTarget("milestone")
  local rows = {}
  local milestones = query[[
    from m = index.pages("milestone")
    where issues.refName(m.project) == name
    order by m.sortOrder asc, m.name asc
  ]]
  for _, m in ipairs(milestones) do
    local c = counts[m.name] or { done = 0, total = 0 }
    table.insert(rows, dom.div {
      class = "sb-issue-milestone",
      pageLink(m.name, m.displayName),
      dom.span { class = "sb-issue-meta", dom.text(progressText(c) .. (m.targetDate and (" · " .. tostring(m.targetDate)) or "")) },
    })
  end
  local projectIssues = query[[
    from i = index.pages("issue")
    where issues.refName(i.project) == name
    order by i.priorityOrder asc, i.name asc
  ]]
  return widget.htmlBlock(dom.div {
    class = "sb-issue-project",
    dom.div { class = "sb-issue-project-facts", facts },
    #rows > 0 and dom.div { class = "sb-issue-milestones", rows } or "",
    issues.backlog(projectIssues, {
      stateKey = "project",
      hide = { "project" },
      attributes = { project = "[[" .. name .. "]]" },
      empty = "No issues in this project yet.",
    }),
  })
end

-- Values of a link-list attribute as page names, also when it holds one link
local function refNames(value)
  local result = {}
  if type(value) == "string" then value = { value } end
  if type(value) ~= "table" then return result end
  for _, v in ipairs(value) do
    local n = issues.refName(v)
    if n then table.insert(result, n) end
  end
  return result
end

-- One related issue: status chip, key and title linking to it, or the plain
-- page name when there is no such issue
local function relatedIssue(pageName, byName)
  local i = byName[pageName]
  if not i then return dom.div { class = "sb-issue-related", dom.span { class = "sb-issue-meta", dom.text(pageName) } } end
  return dom.div {
    class = "sb-issue-related",
    issues.statusChip(i),
    dom.a {
      class = "sb-issue-key",
      href = "/" .. js.window.encodeURI(i.name),
      ["data-ref"] = i.name,
      dom.text(issues.key(i)),
    },
    pageLink(i.name, i.displayName),
  }
end

--- Renders what hangs off an issue page: its sub-issues with how many are done, the issues blocking it and those it blocks. Rows without entries are left out; links to missing pages show as text.
--- @param page? string the issue page (default: the current page)
--- @return table a block widget
--- @see Library/silverbulletmd/Issues
function issues.relations(page)
  local name = page or renderingPage()
  local all = query[[from i = index.pages("issue")]]
  local byName = {}
  for _, i in ipairs(all) do byName[i.name] = i end
  local me = byName[name]
  if not me then
    -- Not indexed (yet): read the page's own frontmatter
    local ok, text = pcall(space.readPage, name)
    me = ok and index.extractFrontmatter(text).frontmatter or {}
  end
  local rows = {}
  local function row(label, items)
    if #items == 0 then return end
    table.insert(rows, dom.div {
      class = "sb-issue-relation",
      dom.div { class = "sb-issue-relation-label", dom.text(label) },
      dom.div { class = "sb-issue-relation-items", items },
    })
  end
  local children, done = {}, 0
  local blocks = {}
  for _, i in ipairs(all) do
    if issues.refName(i.parent) == name then
      table.insert(children, relatedIssue(i.name, byName))
      if i.done then done = done + 1 end
    end
    if table.includes(refNames(i.blockedBy), name) then
      table.insert(blocks, relatedIssue(i.name, byName))
    end
  end
  row("Sub-issues " .. done .. "/" .. #children .. " done", children)
  local blockers = {}
  for _, n in ipairs(refNames(me.blockedBy)) do table.insert(blockers, relatedIssue(n, byName)) end
  row("Blocked by", blockers)
  row("Blocks", blocks)
  if #rows == 0 then return "" end
  return widget.htmlBlock(dom.div { class = "sb-issue-relations", rows })
end

--- Renders where an issue page sits as a one-line breadcrumb: its project, milestone and parent issues, outermost first. Links to missing pages show as text.
--- @param page? string the issue page (default: the current page)
--- @return string|table a block widget, or `""` when the issue has no project, milestone or parent
--- @see Library/silverbulletmd/Issues
function issues.breadcrumb(page)
  local name = page or renderingPage()
  local function lookup(target)
    return (query[[from p = index.pages() where p.name == target limit 1]])[1]
  end
  local me = lookup(name)
  if not me then
    local ok, text = pcall(space.readPage, name)
    me = ok and index.extractFrontmatter(text).frontmatter or {}
  end
  local crumbs = {}
  local function add(node)
    if #crumbs > 0 then table.insert(crumbs, dom.span { class = "sb-issue-crumb-sep", dom.text("›") }) end
    table.insert(crumbs, node)
  end
  for _, attr in ipairs({ "project", "milestone" }) do
    local target = issues.refName(me[attr])
    if target then
      local p = lookup(target)
      add(p and pageLink(target, p.displayName) or dom.span { class = "sb-issue-meta", dom.text(target) })
    end
  end
  -- Parents, nearest first; stop at a cycle or after 10 levels
  local parents, seen = {}, { [name] = true }
  local target = issues.refName(me.parent)
  while target and not seen[target] and #parents < 10 do
    seen[target] = true
    local p = lookup(target)
    table.insert(parents, 1, { name = target, page = p })
    target = p and issues.refName(p.parent) or nil
  end
  for _, parent in ipairs(parents) do
    local p = parent.page
    if p then
      add(dom.span {
        class = "sb-issue-crumb",
        dom.a { class = "sb-issue-key", href = "/" .. js.window.encodeURI(p.name), ["data-ref"] = p.name, dom.text(issues.key(p)) },
        pageLink(p.name, p.displayName),
      })
    else
      add(dom.span { class = "sb-issue-meta", dom.text(parent.name) })
    end
  end
  if #crumbs == 0 then return "" end
  return widget.htmlBlock(dom.div { class = "sb-issue-breadcrumb", crumbs })
end

-- A page with the given tag, by name, from the index
local function pageTagged(name, tag)
  return (query[[from p = index.pages(tag) where p.name == name limit 1]])[1]
end

--- Renders a milestone page's header (its project, progress and target date) and its issues as a table.
--- @param milestone? string|table the milestone page (default: the current page)
--- @return table a block widget
--- @see Library/silverbulletmd/Issues
function issues.milestoneView(milestone)
  local name = type(milestone) == "table" and milestone.name or milestone or renderingPage()
  local m = pageTagged(name, "milestone") or { name = name }
  local items = query[[
    from i = index.pages("issue")
    where issues.refName(i.milestone) == name
    order by i.priorityOrder asc, i.name asc
  ]]
  local done = 0
  for _, i in ipairs(items) do if i.done then done = done + 1 end end
  local facts = {}
  local project = issues.refName(m.project)
  if project then
    local p = pageTagged(project, "project")
    table.insert(facts, pageLink(project, p and p.displayName))
  end
  local meta = progressText({ done = done, total = #items }) .. " done"
  if m.targetDate then meta = meta .. " · due " .. tostring(m.targetDate) end
  table.insert(facts, dom.span { class = "sb-issue-meta", dom.text(meta) })
  return widget.htmlBlock(dom.div {
    class = "sb-issue-project",
    dom.div { class = "sb-issue-project-facts", facts },
    issues.backlog(items, {
      stateKey = "milestone",
      hide = { "project", "milestone" },
      attributes = { milestone = "[[" .. name .. "]]", project = project and ("[[" .. project .. "]]") or nil },
      empty = "No issues in this milestone yet.",
    }),
  })
end

-- The open page, when it carries the tag
local function currentPageTagged(tag)
  local path = editor.getCurrentPath()
  if not path or not path:match("%.md$") then return nil end
  return pageTagged(editor.getCurrentPage(), tag)
end

-- Registers a view; a client without view priorities gets it in registration order
local function defineView(spec)
  if not pcall(view.define, spec) then
    spec.priority = nil
    view.define(spec)
  end
end

-- Where every issue page sits, above its frontmatter
defineView {
  name = "issues.breadcrumb",
  title = "Breadcrumb",
  dock = "page-top",
  priority = 10,
  frame = "minimal",
  supportedDocks = { "page-top", "page-bottom" },
  defaultOpen = true,
  refreshOn = { "navigate", "index" },
  content = function()
    local i = currentPageTagged("issue")
    if not i then return "" end
    return issues.breadcrumb(i.name)
  end,
}

-- Sub-issues and blockers after the description of every issue page
defineView {
  name = "issues.relations",
  title = "Relations",
  dock = "page-bottom",
  priority = 10,
  frame = "minimal",
  supportedDocks = { "page-bottom", "page-top", "rhs" },
  defaultOpen = true,
  refreshOn = { "navigate", "index" },
  content = function()
    local i = currentPageTagged("issue")
    if not i then return "" end
    return issues.relations(i.name)
  end,
}

-- Status, milestones and board at the bottom of every project and milestone page
defineView {
  name = "issues.project",
  title = "Project",
  dock = "page-bottom",
  priority = 10,
  frame = "minimal",
  supportedDocks = { "page-bottom", "page-top" },
  defaultOpen = true,
  widget = widget.new {
    refreshOn = { "navigate", "index" },
    content = function()
      local p = currentPageTagged("project")
      if p then return issues.projectView(p.name) end
      local m = currentPageTagged("milestone")
      if m then return issues.milestoneView(m.name) end
      return ""
    end,
  },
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

.sb-issue-truncate {
  display: block;
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.sb-issue-labels {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.25em;
}

.sb-issue-project-facts {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75em;
  margin-bottom: 0.75em;
}

.sb-issue-milestones {
  display: grid;
  gap: 0.25em;
  margin-bottom: 1em;
}

.sb-issue-milestone {
  display: flex;
  justify-content: space-between;
  gap: 1em;
}

.sb-issue-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.4em;
  font-size: 0.9em;
}

.sb-issue-crumb {
  display: inline-flex;
  align-items: baseline;
  gap: 0.4em;
}

.sb-issue-crumb-sep {
  color: var(--subtle-color);
}

.sb-issue-relations {
  display: grid;
  gap: 0.4em;
}

.sb-issue-relation {
  display: grid;
  grid-template-columns: 9em 1fr;
  gap: 0.75em;
}

.sb-issue-relation-label {
  color: var(--subtle-color);
  font-size: 0.9em;
}

.sb-issue-related {
  display: flex;
  align-items: baseline;
  gap: 0.5em;
}

.sb-issue-related > .sb-in-enum-chip,
.sb-issue-related > .sb-issue-key {
  flex: none;
  white-space: nowrap;
}
```
