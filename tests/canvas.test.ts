import { readFileSync } from "node:fs";
import { beforeAll, beforeEach, describe, expect, test } from "vitest";
import { evalStatement } from "../../silverbullet/client/space_lua/compiler/compile.ts";
import { parseBlock } from "../../silverbullet/client/space_lua/parse.ts";
import {
  LuaEnv,
  LuaStackFrame,
  luaValueToJS,
} from "../../silverbullet/client/space_lua/runtime.ts";
import { luaBuildStandardEnv } from "../../silverbullet/client/space_lua/stdlib.ts";
import { extractSpaceLuaFromPageText } from "../../silverbullet/client/space_lua_blocks_test_util.ts";

const JSONCANVAS_LUA = extractSpaceLuaFromPageText(
  readFileSync(
    new URL("../Library/silverbulletmd/Canvas.md", import.meta.url),
    "utf8",
  ),
);

const env = new LuaEnv(luaBuildStandardEnv());

async function run(code: string) {
  const block = parseBlock(code);
  const frame = LuaStackFrame.createWithGlobalEnv(env, block.ctx);
  try {
    await evalStatement(block, new LuaEnv(env), frame);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new Error(msg);
  }
  return frame;
}

async function lua(code: string) {
  const frame = await run(code);
  return luaValueToJS(env.get("out"), frame);
}

beforeAll(async () => {
  await run(`
    calls = {}
    files = {}
    fileMetas = {}
    pages = {}
    indexedCanvases = {}
    listeners = {}
    commands = {}
    docEditors = {}
    codeWidgets = {}
    promptResult = nil
    filterBoxChoice = nil

    event = { listen = function(spec) listeners[spec.name] = spec.run end }
    command = { define = function(spec) commands[spec.name] = spec.run end }
    documentEditor = { define = function(spec) docEditors[spec.name] = spec end }
    codeWidget = { define = function(spec) codeWidgets[spec.language] = spec end }
    widget = { new = function(spec) return spec end }
    configStore = {}
    config = {
      unset = "__UNSET__",
      get = function(key, fallback)
        local cur = configStore
        for part in string.gmatch(key, "[^%.]+") do
          if type(cur) ~= "table" then return fallback end
          cur = cur[part]
        end
        if cur == nil then return fallback end
        return cur
      end,
      merge = function(path, val)
        local cur = configStore
        for i = 1, #path - 1 do
          local k = path[i]
          if type(cur[k]) ~= "table" then cur[k] = {} end
          cur = cur[k]
        end
        local last = path[#path]
        if type(cur[last]) ~= "table" then cur[last] = {} end
        for k, v in pairs(val) do
          if v == config.unset then
            cur[last][k] = nil
          else
            cur[last][k] = v
          end
        end
      end,
    }
    markdown = {
      markdownToHtml = function(md) return "<p>" .. md .. "</p>" end,
    }
    editor = {
      flashNotification = function(m, t) table.insert(calls, { "flash", m, t }) end,
      prompt = function(msg, def)
        table.insert(calls, { "prompt", msg, def })
        return promptResult
      end,
      navigate = function(target, replace, newWindow)
        table.insert(calls, { "navigate", target, replace, newWindow })
      end,
      openUrl = function(url)
        table.insert(calls, { "openUrl", url })
      end,
      filterBox = function(label, options)
        table.insert(calls, { "filterBox", label, options })
        if type(filterBoxChoice) == "function" then
          return filterBoxChoice(options)
        end
        return filterBoxChoice
      end,
    }
    space = {
      readDocument = function(p)
        table.insert(calls, { "read", p })
        if files[p] == nil then error("not found: " .. p) end
        return encoding.utf8Encode(files[p])
      end,
      writeDocument = function(p, bytes)
        local text = encoding.utf8Decode(bytes)
        files[p] = text
        table.insert(calls, { "write", p, text })
      end,
      listDocuments = function()
        local l = {}
        for name in pairs(files) do table.insert(l, { name = name }) end
        table.sort(l, function(a, b) return a.name < b.name end)
        return l
      end,
      getDocumentMeta = function(p)
        if fileMetas[p] then return fileMetas[p] end
        return { name = p, tag = "document", lastModified = 1000 }
      end,
      listPages = function()
        local l = {}
        for name in pairs(pages) do table.insert(l, { name = name }) end
        table.sort(l, function(a, b) return a.name < b.name end)
        return l
      end,
      readPage = function(name)
        if pages[name] == nil then error("page not found: " .. name) end
        return pages[name]
      end,
    }
    index = {
      indexObjects = function(p, objs) table.insert(calls, { "index", p, objs }) end,
      clearFileIndex = function(p) table.insert(calls, { "clear", p }) end,
      tag = function(t)
        if t ~= "canvas" then error("unexpected tag " .. t) end
        return indexedCanvases
      end,
    }
  `);
  await run(JSONCANVAS_LUA);
});

beforeEach(async () => {
  await run(`
    calls = {}
    files = {}
    fileMetas = {}
    pages = {}
    indexedCanvases = {}
    promptResult = nil
    filterBoxChoice = nil
    canvas._module = nil
  `);
});

describe("registrations", () => {
  test("registers Canvas documentEditor and canvas codeWidget", async () => {
    expect(
      await lua(`out = {
        docEditorName = docEditors["Canvas"] and docEditors["Canvas"].name,
        docEditorExts = docEditors["Canvas"] and docEditors["Canvas"].extensions,
        hasOpen = type(docEditors["Canvas"] and docEditors["Canvas"].open) == "function",
        hasCodeWidget = type(codeWidgets["canvas"] and codeWidgets["canvas"].render) == "function",
      }`),
    ).toEqual({
      docEditorName: "Canvas",
      docEditorExts: ["canvas"],
      hasOpen: true,
      hasCodeWidget: true,
    });
  });
});

describe("canvas.parse", () => {
  test("parses a valid JSON Canvas object", async () => {
    expect(
      await lua(`local c, err = canvas.parse('{"nodes":[{"id":"n1","type":"text","x":0,"y":0,"width":100,"height":50,"text":"Hi"}],"edges":[]}')
        out = { ok = c ~= nil, err = err, nodes = #c.nodes, edges = #c.edges, id = c.nodes[1].id }`),
    ).toEqual({ ok: true, nodes: 1, edges: 0, id: "n1" });
  });

  test("empty string returns empty nodes and edges", async () => {
    expect(
      await lua(`local c, err = canvas.parse("   ")
        out = { ok = c ~= nil, err = err, nodes = #c.nodes, edges = #c.edges }`),
    ).toEqual({ ok: true, nodes: 0, edges: 0 });
  });

  test("defaults missing nodes or edges arrays", async () => {
    expect(
      await lua(`local c = canvas.parse("{}")
        out = { nodes = #c.nodes, edges = #c.edges }`),
    ).toEqual({ nodes: 0, edges: 0 });
  });

  test("returns nil and error on invalid JSON or non-object", async () => {
    expect(
      await lua(`local a, e1 = canvas.parse("{bad")
        local b, e2 = canvas.parse("[1,2]")
        local c, e3 = canvas.parse('{"nodes":"nope"}')
        local d, e4 = canvas.parse('{"edges":123}')
        out = {
          a == nil and type(e1) == "string",
          b == nil and type(e2) == "string",
          c == nil and type(e3) == "string",
          d == nil and type(e4) == "string",
        }`),
    ).toEqual([true, true, true, true]);
  });
});

describe("canvas.buildObjects", () => {
  const PATH = "Maps/Architecture.canvas";

  test("emits canvas summary and all four canvas-node types with zero canvas-edge tags", async () => {
    const sample = JSON.stringify({
      nodes: [
        {
          id: "t1",
          type: "text",
          x: 10,
          y: 20,
          width: 200,
          height: 100,
          color: "1",
          text: "First line\nSecond line",
        },
        {
          id: "f1",
          type: "file",
          x: 300,
          y: 20,
          width: 200,
          height: 100,
          file: "Notes/Design.md",
        },
        {
          id: "f2",
          type: "file",
          x: 300,
          y: 160,
          width: 200,
          height: 100,
          file: "Assets/Diagram.png",
        },
        {
          id: "l1",
          type: "link",
          x: 10,
          y: 160,
          width: 200,
          height: 80,
          url: "https://silverbullet.md",
        },
        {
          id: "g1",
          type: "group",
          x: 0,
          y: 0,
          width: 600,
          height: 300,
          label: "Core",
        },
      ],
      edges: [],
    });

    const objs = (await lua(
      `out = canvas.buildObjects(${JSON.stringify(PATH)}, ${JSON.stringify(sample)}, { lastModified = 4242 })`,
    )) as Array<Record<string, unknown>>;

    // Zero canvas-edge tags ever
    expect(objs.filter((o) => o.tag === "canvas-edge")).toHaveLength(0);

    const canvasObj = objs.find((o) => o.tag === "canvas");
    expect(canvasObj).toEqual({
      tag: "canvas",
      ref: PATH,
      file: PATH,
      name: "Maps/Architecture",
      nodeCount: 5,
      edgeCount: 0,
    });

    const textNode = objs.find((o) => o.ref === `${PATH}@t1`);
    expect(textNode).toMatchObject({
      tag: "canvas-node",
      canvas: PATH,
      id: "t1",
      type: "text",
      x: 10,
      y: 20,
      width: 200,
      height: 100,
      color: "1",
      text: "First line\nSecond line",
      group: "Core",
      groups: ["Core"],
    });

    const mdFileNode = objs.find((o) => o.ref === `${PATH}@f1`);
    expect(mdFileNode).toMatchObject({
      tag: "canvas-node",
      id: "f1",
      type: "file",
      file: "Notes/Design.md",
      page: "Notes/Design",
    });

    const pngFileNode = objs.find((o) => o.ref === `${PATH}@f2`);
    expect(pngFileNode).toMatchObject({
      tag: "canvas-node",
      id: "f2",
      type: "file",
      file: "Assets/Diagram.png",
    });
    expect(pngFileNode?.page).toBeUndefined();

    const linkNode = objs.find((o) => o.ref === `${PATH}@l1`);
    expect(linkNode).toMatchObject({
      tag: "canvas-node",
      id: "l1",
      type: "link",
      url: "https://silverbullet.md",
    });

    const groupNode = objs.find((o) => o.ref === `${PATH}@g1`);
    expect(groupNode).toMatchObject({
      tag: "canvas-node",
      id: "g1",
      type: "group",
      label: "Core",
    });
    // Group never contains itself
    expect(groupNode?.group).toBeUndefined();
    expect(groupNode?.groups).toBeUndefined();
  });

  test("spatial group containment orders outermost to innermost and falls back to group id", async () => {
    const sample = JSON.stringify({
      nodes: [
        {
          id: "outer",
          type: "group",
          x: 0,
          y: 0,
          width: 1000,
          height: 1000,
          label: "Outer",
        },
        {
          id: "inner_id",
          type: "group",
          x: 100,
          y: 100,
          width: 400,
          height: 400,
          label: "",
        },
        {
          id: "card",
          type: "text",
          x: 200,
          y: 200,
          width: 100,
          height: 60,
          text: "Inside both",
        },
        {
          id: "outside",
          type: "text",
          x: 1200,
          y: 1200,
          width: 100,
          height: 60,
          text: "Outside",
        },
      ],
      edges: [],
    });

    const objs = (await lua(
      `out = canvas.buildObjects(${JSON.stringify(PATH)}, ${JSON.stringify(sample)})`,
    )) as Array<Record<string, unknown>>;

    const card = objs.find((o) => o.id === "card");
    expect(card?.groups).toEqual(["Outer", "inner_id"]);
    expect(card?.group).toBe("inner_id");

    const inner = objs.find((o) => o.id === "inner_id");
    expect(inner?.groups).toEqual(["Outer"]);
    expect(inner?.group).toBe("Outer");

    const outside = objs.find((o) => o.id === "outside");
    expect(outside?.group).toBeUndefined();
    expect(outside?.groups).toBeUndefined();
  });

  test("extracts #tags from node text, group label, and enclosing group labels without turning plain titles or headings into tags", async () => {
    const sample = JSON.stringify({
      nodes: [
        {
          id: "g_plain",
          type: "group",
          x: 0,
          y: 0,
          width: 800,
          height: 800,
          label: "Plain Title",
        },
        {
          id: "g_tagged",
          type: "group",
          x: 50,
          y: 50,
          width: 500,
          height: 500,
          label: "Backend #infra #project/core",
        },
        {
          id: "t1",
          type: "text",
          x: 100,
          y: 100,
          width: 200,
          height: 100,
          text: "# Heading\nSee https://example.com#frag and #todo-1 #infra",
        },
        {
          id: "t2",
          type: "text",
          x: 600,
          y: 600,
          width: 100,
          height: 60,
          text: "No hashtags here",
        },
      ],
      edges: [],
    });

    const objs = (await lua(
      `out = canvas.buildObjects(${JSON.stringify(PATH)}, ${JSON.stringify(sample)})`,
    )) as Array<Record<string, unknown>>;

    const t1 = objs.find((o) => o.id === "t1");
    expect(t1?.tags).toEqual(["todo-1", "infra", "project/core"]);
    expect(t1?.itags).toEqual([
      "canvas-node",
      "todo-1",
      "infra",
      "project/core",
    ]);

    const gTagged = objs.find((o) => o.id === "g_tagged");
    expect(gTagged?.tags).toEqual(["infra", "project/core"]);
    expect(gTagged?.itags).toEqual(["canvas-node", "infra", "project/core"]);

    const gPlain = objs.find((o) => o.id === "g_plain");
    expect(gPlain?.tags).toBeUndefined();
    expect(gPlain?.itags).toBeUndefined();

    const t2 = objs.find((o) => o.id === "t2");
    expect(t2?.tags).toBeUndefined();
    expect(t2?.itags).toBeUndefined();
  });

  test("emits native relation objects for file nodes, wikilinks in text nodes, and canvas edges", async () => {
    const sample = JSON.stringify({
      nodes: [
        {
          id: "f_md",
          type: "file",
          x: 0,
          y: 0,
          width: 200,
          height: 100,
          file: "Specs/Auth.md",
        },
        {
          id: "f_md2",
          type: "file",
          x: 300,
          y: 0,
          width: 200,
          height: 100,
          file: "Specs/Tokens.md",
        },
        {
          id: "f_img",
          type: "file",
          x: 0,
          y: 200,
          width: 200,
          height: 100,
          file: "Images/Flow.png",
        },
        {
          id: "t_links",
          type: "text",
          x: 300,
          y: 200,
          width: 250,
          height: 120,
          text: "Summary line\nLinks to [[Guide/Setup|Setup]] and [[Guide/FAQ#Auth]] and [[Guide/Notes@42]]",
        },
      ],
      edges: [
        {
          id: "e1",
          fromNode: "f_md",
          fromSide: "right",
          toNode: "f_md2",
          toSide: "left",
          fromEnd: "none",
          toEnd: "arrow",
          label: "depends on",
          color: "2",
        },
        {
          id: "e2",
          fromNode: "t_links",
          toNode: "f_img",
          label: "   ",
        },
      ],
    });

    const objs = (await lua(
      `out = canvas.buildObjects(${JSON.stringify(PATH)}, ${JSON.stringify(sample)}, { lastModified = 98765 })`,
    )) as Array<Record<string, unknown>>;

    // Zero canvas-edge tags
    expect(objs.filter((o) => o.tag === "canvas-edge")).toHaveLength(0);

    const rels = objs.filter((o) => o.tag === "relation");

    // 1. File node -> .md page
    expect(rels.find((r) => r.ref === `${PATH}@rel:f_md`)).toMatchObject({
      tag: "relation",
      from: PATH,
      fromTag: "canvas",
      to: "Specs/Auth",
      toTag: "page",
      kind: "mention",
      via: "canvas-file",
      page: PATH,
      pageLastModified: 98765,
    });

    // 2. File node -> non-.md document
    expect(rels.find((r) => r.ref === `${PATH}@rel:f_img`)).toMatchObject({
      tag: "relation",
      from: PATH,
      fromTag: "canvas",
      to: "Images/Flow.png",
      toTag: "document",
      kind: "mention",
      via: "canvas-file",
      page: PATH,
      pageLastModified: 98765,
    });

    // 3. Wikilinks inside text node
    const textRels = rels.filter((r) => r.via === "canvas-text");
    expect(textRels).toHaveLength(3);
    expect(textRels[0]).toMatchObject({
      ref: `${PATH}@rel:t_links:1`,
      from: `${PATH}@t_links`,
      fromTag: "canvas-node",
      to: "Guide/Setup",
      toTag: "page",
      kind: "mention",
      via: "canvas-text",
      page: PATH,
      snippet: "Summary line",
      pageLastModified: 98765,
    });
    expect(textRels[1]).toMatchObject({
      ref: `${PATH}@rel:t_links:2`,
      to: "Guide/FAQ",
      toTag: "page",
    });
    expect(textRels[2]).toMatchObject({
      ref: `${PATH}@rel:t_links:3`,
      to: "Guide/Notes",
      toTag: "page",
    });

    // 4. Canvas edge between two .md file nodes
    expect(rels.find((r) => r.ref === `${PATH}@e1`)).toEqual({
      tag: "relation",
      ref: `${PATH}@e1`,
      from: "Specs/Auth",
      fromTag: "page",
      to: "Specs/Tokens",
      toTag: "page",
      kind: "depends on",
      via: "canvas",
      page: PATH,
      snippet: "depends on",
      pageLastModified: 98765,
      id: "e1",
      fromNode: "f_md",
      toNode: "f_md2",
      fromSide: "right",
      toSide: "left",
      fromEnd: "none",
      toEnd: "arrow",
      label: "depends on",
      color: "2",
    });

    // 5. Unlabeled canvas edge between non-.md nodes
    expect(rels.find((r) => r.ref === `${PATH}@e2`)).toMatchObject({
      tag: "relation",
      ref: `${PATH}@e2`,
      from: `${PATH}@t_links`,
      fromTag: "canvas-node",
      to: `${PATH}@f_img`,
      toTag: "canvas-node",
      kind: "canvas-edge",
      via: "canvas",
      page: PATH,
      pageLastModified: 98765,
      id: "e2",
      fromNode: "t_links",
      toNode: "f_img",
    });
  });

  test("returns nil and error for corrupt JSON", async () => {
    expect(
      await lua(`local objs, err = canvas.buildObjects("${PATH}", "{not valid json")
        out = { objs == nil, type(err) == "string" }`),
    ).toEqual([true, true]);
  });
});

describe("indexing and reconciliation", () => {
  const PATH = "Boards/Plan.canvas";

  test("indexFile indexes a .canvas file and ignores non-.canvas files", async () => {
    expect(
      await lua(`files["${PATH}"] = '{"nodes":[],"edges":[]}'
        files["Notes/readme.txt"] = "hello"
        canvas.indexFile("Notes/readme.txt")
        canvas.indexFile("${PATH}")
        out = { #calls, calls[1][1], calls[2][1], calls[2][2], calls[2][3][1].tag }`),
    ).toEqual([2, "read", "index", PATH, "canvas"]);
  });

  test("indexFile handles corrupt JSON and missing files without throwing", async () => {
    expect(
      await lua(`files["${PATH}"] = "{corrupt"
        canvas.indexFile("${PATH}")
        canvas.indexFile("Missing/file.canvas")
        local indexed = 0
        for _, c in ipairs(calls) do
          if c[1] == "index" then indexed = indexed + 1 end
        end
        out = indexed`),
    ).toBe(0);
  });

  test("document:index listener filters for .canvas files case-insensitively", async () => {
    expect(
      await lua(`files["Boards/UPPER.CANVAS"] = '{"nodes":[],"edges":[]}'
        files["Boards/other.md"] = "# hi"
        listeners["document:index"]({ name = "document:index", data = "Boards/other.md" })
        listeners["document:index"]({ name = "document:index", data = "Boards/UPPER.CANVAS" })
        out = { #calls, calls[#calls][1], calls[#calls][2] }`),
    ).toEqual([2, "index", "Boards/UPPER.CANVAS"]);
  });

  test("index:scriptsLoaded reconciles missing canvases and skips already indexed ones", async () => {
    expect(
      await lua(`files["Boards/One.canvas"] = '{"nodes":[],"edges":[]}'
        files["Boards/Two.canvas"] = '{"nodes":[],"edges":[]}'
        files["Boards/Other.txt"] = "text"
        indexedCanvases = { { tag = "canvas", ref = "Boards/One.canvas", file = "Boards/One.canvas" } }
        listeners["index:scriptsLoaded"]({ name = "index:scriptsLoaded" })
        local cleared = {}
        for _, c in ipairs(calls) do
          if c[1] == "clear" then table.insert(cleared, c[2]) end
        end
        out = cleared`),
    ).toEqual(["Boards/Two.canvas"]);
  });
});

describe("Canvas: New command", () => {
  test("appends .canvas if missing, writes empty canvas, and navigates", async () => {
    expect(
      await lua(`promptResult = "Maps/Roadmap"
        commands["Canvas: New"]()
        out = {
          content = files["Maps/Roadmap.canvas"],
          nav = calls[#calls],
        }`),
    ).toEqual({
      content: '{"nodes":[],"edges":[]}\n',
      nav: ["navigate", "Maps/Roadmap.canvas", null, null],
    });
  });

  test("does not double-append .canvas extension", async () => {
    expect(
      await lua(`promptResult = "Maps/Already.canvas"
        commands["Canvas: New"]()
        out = {
          exists = files["Maps/Already.canvas"] ~= nil,
          doubled = files["Maps/Already.canvas.canvas"] ~= nil,
        }`),
    ).toEqual({ exists: true, doubled: false });
  });

  test("does nothing when prompt is cancelled or blank", async () => {
    expect(
      await lua(`promptResult = nil
        commands["Canvas: New"]()
        promptResult = "   "
        commands["Canvas: New"]()
        local writes = 0
        for _, c in ipairs(calls) do
          if c[1] == "write" then writes = writes + 1 end
        end
        out = writes`),
    ).toBe(0);
  });
});

describe("canvas.render (headless)", () => {
  test("returns a Markdown summary widget for JSON text and canvas file path", async () => {
    expect(
      await lua(`files["Maps/Demo.canvas"] = '{"nodes":[{"id":"n1","type":"text","x":0,"y":0,"width":100,"height":50,"text":"Hello"}],"edges":[]}'
        local w1 = canvas.render("Maps/Demo.canvas")
        local w2 = codeWidgets["canvas"].render('{"nodes":[],"edges":[]}')
        local w3 = canvas.render("{broken")
        out = {
          w1Display = w1.display,
          w1HasText = string.find(w1.markdown, "1", 1, true) ~= nil,
          w2Display = w2.display,
          w3HasErr = string.find(w3.markdown, "Invalid", 1, true) ~= nil,
        }`),
    ).toEqual({
      w1Display: "block",
      w1HasText: true,
      w2Display: "block",
      w3HasErr: true,
    });
  });
});

describe("documentEditor integration", () => {
  test("wires mountCanvasEditor, openFile, 3-way merge on requestSave, pickFile, and readPagePreview", async () => {
    const result = await lua(`
      local editorLog = {}
      local dirty = false
      local currentText = '{"nodes":[],"edges":[]}\\n'
      local savedBytes = nil
      local capturedOpts = nil

      canvas._module = {
        mountCanvasEditor = function(opts)
          capturedOpts = opts
          return {
            isDirty = function() return dirty end,
            getText = function() return currentText end,
            markSaved = function()
              dirty = false
              table.insert(editorLog, "markSaved")
            end,
            applyExternalText = function(text, samePath, focusNodeId)
              table.insert(editorLog, { "applyExternalText", text, samePath, focusNodeId })
              currentText = text
            end,
            focus = function() table.insert(editorLog, "focus") end,
            destroy = function() table.insert(editorLog, "destroy") end,
          }
        end,
      }

      files["Maps/Board.canvas"] = '{"nodes":[],"edges":[]}\\n'
      fileMetas["Maps/Board.canvas"] = { name = "Maps/Board.canvas", lastModified = 100 }
      pages["Notes/Intro"] = "---\\ntags: demo\\n---\\n# Hello\\nBody text"

      local handle = docEditors["Canvas"].open({
        container = "FAKE_DOM",
        data = encoding.utf8Encode('{"nodes":[],"edges":[]}\\n'),
        meta = { name = "Maps/Board.canvas", lastModified = 100 },
        details = { type = "header", header = "node1" },
        readOnly = false,
        markDirty = function() table.insert(editorLog, "markDirty") end,
        save = function(bytes)
          savedBytes = encoding.utf8Decode(bytes)
          table.insert(editorLog, "save")
        end,
      })

      -- Clean requestSave is a no-op
      handle.requestSave()

      -- Simulate remote modification before local save
      dirty = true
      currentText = '{"nodes":[{"id":"local"}],"edges":[]}\\n'
      files["Maps/Board.canvas"] = '{"nodes":[{"id":"remote"}],"edges":[]}\\n'
      fileMetas["Maps/Board.canvas"] = { name = "Maps/Board.canvas", lastModified = 200 }
      handle.requestSave()

      -- Test openFile reuse (samePath = true, focusNodeId = "n2")
      handle.openFile(
        encoding.utf8Encode('{"nodes":[{"id":"n2"}],"edges":[]}\\n'),
        { name = "Maps/Board.canvas", lastModified = 300 },
        { type = "header", header = "n2" }
      )

      -- Test callbacks: pickFile (page gets .md) & readPagePreview (strips frontmatter)
      filterBoxChoice = function(opts)
        for _, o in ipairs(opts) do
          if o.name == "Notes/Intro.md" then return o end
        end
        return opts[1]
      end
      local picked = capturedOpts.callbacks.pickFile()
      local preview = capturedOpts.callbacks.readPagePreview("Notes/Intro.md")

      handle.focus()
      handle.destroy()

      out = {
        initialFocus = capturedOpts.initialFocusNodeId,
        picked = picked,
        preview = preview,
        savedBytes = savedBytes,
        editorLog = editorLog,
      }
    `);

    expect(result).toEqual({
      initialFocus: "node1",
      picked: "Notes/Intro.md",
      preview: "# Hello\nBody text",
      savedBytes: '{"nodes":[{"id":"remote"}],"edges":[]}\n',
      editorLog: [
        [
          "applyExternalText",
          '{"nodes":[{"id":"remote"}],"edges":[]}\n',
          true,
          null,
        ],
        "save",
        "markSaved",
        [
          "applyExternalText",
          '{"nodes":[{"id":"n2"}],"edges":[]}\n',
          true,
          "n2",
        ],
        "focus",
        "destroy",
      ],
    });
  });
});
