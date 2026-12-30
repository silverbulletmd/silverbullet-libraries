import { readFileSync } from "node:fs";
import { beforeAll, beforeEach, describe, expect, test } from "vitest";
import { evalStatement } from "../../silverbullet/client/space_lua/compiler/compile.ts";
import { parseBlock } from "../../silverbullet/client/space_lua/parse.ts";
import {
  jsToLuaValue,
  LuaEnv,
  LuaStackFrame,
  luaValueToJS,
} from "../../silverbullet/client/space_lua/runtime.ts";
import { luaBuildStandardEnv } from "../../silverbullet/client/space_lua/stdlib.ts";
import { extractSpaceLuaFromPageText } from "../../silverbullet/client/space_lua_blocks_test_util.ts";

// The library under test. Core's runtime comes from the silverbullet checkout
// next to this repository, in silverbullet-app
const CSV_LUA = extractSpaceLuaFromPageText(
  readFileSync(
    new URL("../Library/silverbulletmd/CSV.md", import.meta.url),
    "utf8",
  ),
);

const env = new LuaEnv(luaBuildStandardEnv());

/** The `tags` configuration `config.get("tags")` returns, set per test. */
let tags: Record<string, unknown> = {};

async function run(code: string) {
  const block = parseBlock(code);
  const frame = LuaStackFrame.createWithGlobalEnv(env, block.ctx);
  try {
    await evalStatement(block, new LuaEnv(env), frame);
  } catch (e: any) {
    throw new Error(String(e?.message ?? e));
  }
  return frame;
}

/** Runs `code` and returns the global `out` as a JS value. */
async function lua(code: string) {
  const frame = await run(code);
  return luaValueToJS(env.get("out"), frame);
}

beforeAll(async () => {
  env.set(
    "config",
    jsToLuaValue({
      get: (key: unknown, fallback: unknown) =>
        key === "tags" ? jsToLuaValue(tags) : fallback,
    }),
  );
  // Stand-ins for the space, index and registration APIs, recording calls
  await run(`
    calls = {}
    files = {}
    csvFiles = {}
    listeners = {}
    commands = {}
    event = { listen = function(spec) listeners[spec.name] = spec.run end }
    command = { define = function(spec) commands[spec.name] = spec.run end }
    editor = { flashNotification = function(m) table.insert(calls, { "flash", m }) end }
    space = {
      readDocument = function(p)
        table.insert(calls, { "read", p })
        if files[p] == nil then error("not found: " .. p) end
        return encoding.utf8Encode(files[p])
      end,
      listDocuments = function()
        local l = {}
        for name in pairs(files) do table.insert(l, { name = name }) end
        table.sort(l, function(a, b) return a.name < b.name end)
        return l
      end,
      getDocumentMeta = function(p) return { name = p, tag = "document" } end,
    }
    index = {
      indexObjects = function(p, objs) table.insert(calls, { "index", p, objs }) end,
      clearFileIndex = function(p) table.insert(calls, { "clear", p }) end,
      tag = function(t)
        if t ~= "csv-file" then error("unexpected tag " .. t) end
        return csvFiles
      end,
    }
  `);
  await run(CSV_LUA);
});

beforeEach(async () => {
  tags = {};
  await run(`calls = {} files = {} csvFiles = {}`);
});

describe("csv.parse", () => {
  test("parses plain records", async () => {
    expect(await lua(`out = csv.parse("a,b\\n1,2\\n")`)).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  test("quoted fields hold delimiters, newlines and doubled quotes", async () => {
    expect(
      await lua(`out = csv.parse('x,y\\n"1,5","say ""hi""\\nthere"')`),
    ).toEqual([
      ["x", "y"],
      ["1,5", 'say "hi"\nthere'],
    ]);
  });

  test("strips a BOM and handles CRLF", async () => {
    expect(
      await lua(`out = csv.parse("\\u{FEFF}date,amt\\r\\n2026-01-02,3\\r\\n")`),
    ).toEqual([
      ["date", "amt"],
      ["2026-01-02", "3"],
    ]);
  });

  test("splits on a custom delimiter", async () => {
    expect(
      await lua(`out = csv.parse("a;b\\n12,50;x", { delimiter = ";" })`),
    ).toEqual([
      ["a", "b"],
      ["12,50", "x"],
    ]);
  });

  test("empty text yields no records", async () => {
    expect(await lua(`out = #csv.parse("")`)).toBe(0);
  });

  test("blank lines are skipped", async () => {
    expect(await lua(`out = csv.parse("a\\n\\n1\\n\\n")`)).toEqual([
      ["a"],
      ["1"],
    ]);
  });

  test("an unterminated quote takes the rest of the text", async () => {
    expect(await lua(`out = csv.parse('a\\n"open,end')`)).toEqual([
      ["a"],
      ["open,end"],
    ]);
  });

  test("keeps empty fields", async () => {
    expect(await lua(`out = csv.parse("a,b,c\\n1,,3")`)).toEqual([
      ["a", "b", "c"],
      ["1", "", "3"],
    ]);
  });

  test("parses large files in linear time", async () => {
    // Pattern searches copy the whole text per call: 10k rows took 9 s that way
    const started = performance.now();
    expect(
      await lua(`local lines = { "sensor,timestamp,value" }
        for i = 1, 10000 do
          table.insert(lines, "sensor-" .. (i % 7) .. ",2026-12-01T10:00:00Z," .. i .. ".125")
        end
        out = #csv.parse(table.concat(lines, "\\n"))`),
    ).toBe(10001);
    expect(performance.now() - started).toBeLessThan(2000);
  });

  test("a quoted empty field on its own line is a record", async () => {
    expect(await lua(`out = csv.parse('a\\n""\\n')`)).toEqual([["a"], [""]]);
  });
});

describe("delimiters", () => {
  test("a delimiter that is not one character is an error, not a hang", async () => {
    expect(
      await lua(`out = { pcall(csv.parse, "a, b\\n1, 2", { delimiter = ", " }) }
        out = { out[1], #csv.parse("a,b", {}) }`),
    ).toEqual([false, 1]);
    expect(await lua(`out = pcall(csv.parse, "a", { delimiter = "" })`)).toBe(
      false,
    );
  });
});

describe("csv.globToPattern", () => {
  test("* stays within one path segment", async () => {
    expect(
      await lua(`local p = csv.globToPattern("Data/*.csv")
        out = { string.match("Data/a.csv", p) ~= nil,
                string.match("Data/x/a.csv", p) ~= nil }`),
    ).toEqual([true, false]);
  });

  test("dots and other pattern characters are literal", async () => {
    expect(
      await lua(`local p = csv.globToPattern("Data/*.csv")
        out = string.match("Data/acsv", p) ~= nil`),
    ).toBe(false);
    expect(
      await lua(
        `out = string.match("a-b (1).csv", csv.globToPattern("a-b (1).csv")) ~= nil`,
      ),
    ).toBe(true);
  });

  test("** crosses path segments", async () => {
    expect(
      await lua(
        `out = string.match("Data/x/y/a.csv", csv.globToPattern("Data/**.csv")) ~= nil`,
      ),
    ).toBe(true);
  });

  test("the whole path must match", async () => {
    expect(
      await lua(
        `out = string.match("Old/Data/a.csv", csv.globToPattern("Data/*.csv")) ~= nil`,
      ),
    ).toBe(false);
  });
});

describe("csv.declarationsFor", () => {
  test("returns matching tags sorted by name, each with its delimiter", async () => {
    tags = {
      expense: { csv: { files: ["Data/Bank/*.csv"] } },
      bank: { csv: { files: ["Data/**.csv"], delimiter: ";" } },
      book: { schema: { type: "object" } },
    };
    expect(await lua(`out = csv.declarationsFor("Data/Bank/jan.csv")`)).toEqual(
      [
        { tag: "bank", delimiter: ";" },
        { tag: "expense", delimiter: "," },
      ],
    );
  });

  test("**/ also matches no folder at all", async () => {
    tags = { expense: { csv: { files: ["Data/**/*.csv"] } } };
    expect(
      await lua(`out = { #csv.declarationsFor("Data/a.csv"),
        #csv.declarationsFor("Data/x/y/a.csv"), #csv.declarationsFor("Other/a.csv") }`),
    ).toEqual([1, 1, 0]);
  });

  test("files may be a single glob string", async () => {
    tags = { expense: { csv: { files: "Data/*.csv" } } };
    expect(await lua(`out = #csv.declarationsFor("Data/a.csv")`)).toBe(1);
  });

  test("returns nothing for a path no tag claims", async () => {
    tags = { expense: { csv: { files: ["Data/Bank/*.csv"] } } };
    expect(await lua(`out = #csv.declarationsFor("Other/jan.csv")`)).toBe(0);
  });

  test("returns nothing when no tags are configured", async () => {
    expect(await lua(`out = #csv.declarationsFor("Data/jan.csv")`)).toBe(0);
  });
});

describe("csv.cleanHeader", () => {
  test("matches how Markdown table headers become attribute names", async () => {
    expect(await lua(`out = csv.cleanHeader("Amount (EUR)")`)).toBe(
      "amount_eur_",
    );
    expect(await lua(`out = csv.cleanHeader("first_name")`)).toBe("first_name");
    expect(await lua(`out = csv.cleanHeader("  Amount ")`)).toBe("amount");
  });
});

describe("csv.buildRows", () => {
  const PATH = "Data/Bank/jan.csv";
  const expenseSchema = {
    type: "object",
    properties: {
      amount: { type: "number" },
      count: { type: "integer" },
      paid: { type: ["boolean", "null"] },
      date: { type: "string", format: "date" },
    },
  };

  test("builds typed, tagged rows", async () => {
    tags = { expense: { schema: expenseSchema, csv: { files: [PATH] } } };
    expect(
      await lua(`out = csv.buildRows("${PATH}",
        "Date,Amount,Paid,Note\\n2026-01-02,12.50,TRUE,\\n",
        {{ tag = "expense", delimiter = "," }})`),
    ).toEqual([
      {
        tag: "expense",
        ref: `${PATH}@1`,
        file: PATH,
        row: 1,
        itags: ["expense"],
        date: "2026-01-02",
        amount: 12.5,
        paid: true,
      },
    ]);
  });

  test("numbers each data row from 1", async () => {
    expect(
      await lua(`local rows = csv.buildRows("${PATH}", "a\\nx\\ny\\n",
          {{ tag = "expense", delimiter = "," }})
        out = { rows[1].row, rows[2].row, rows[2].ref }`),
    ).toEqual([1, 2, `${PATH}@2`]);
  });

  test("integer and boolean columns convert; unknown words stay strings", async () => {
    tags = { expense: { schema: expenseSchema } };
    expect(
      await lua(`local rows = csv.buildRows("${PATH}", "Count,Paid\\n3,false\\n4,yes\\n",
          {{ tag = "expense", delimiter = "," }})
        out = { rows[1].count, rows[1].paid, rows[2].count, rows[2].paid }`),
    ).toEqual([3, false, 4, "yes"]);
  });

  test("nullable schema types convert (schema.nullable compiles to anyOf)", async () => {
    tags = {
      expense: {
        schema: {
          type: "object",
          properties: {
            amount: { anyOf: [{ type: "number" }, { type: "null" }] },
            paid: { anyOf: [{ type: "boolean" }, { type: "null" }] },
          },
        },
      },
    };
    expect(
      await lua(`local rows = csv.buildRows("${PATH}", "Amount,Paid\\n12.5,true\\n,\\n",
          {{ tag = "expense", delimiter = "," }})
        out = { rows[1].amount, rows[1].paid, rows[2].amount == nil }`),
    ).toEqual([12.5, true, true]);
  });

  test("a cell that does not convert stays a string", async () => {
    tags = { expense: { schema: expenseSchema } };
    expect(
      await lua(`out = csv.buildRows("${PATH}", "Amount\\n12,50\\n",
          {{ tag = "expense", delimiter = ";" }})[1].amount`),
    ).toBe("12,50");
  });

  test("reserved column names are dropped", async () => {
    expect(
      await lua(`out = csv.buildRows("${PATH}",
          "Tag,Ref,Tags,Row,File,Page,Pos,Range,Itags,Name\\na,b,c,d,e,f,g,h,i,Ada\\n",
          {{ tag = "expense", delimiter = "," }})`),
    ).toEqual([
      {
        tag: "expense",
        ref: `${PATH}@1`,
        file: PATH,
        row: 1,
        itags: ["expense"],
        name: "Ada",
      },
    ]);
  });

  test("ragged rows: missing cells are absent, extra cells dropped", async () => {
    expect(
      await lua(`local rows = csv.buildRows("${PATH}", "A,B\\n1\\n1,2,3\\n",
          {{ tag = "expense", delimiter = "," }})
        out = { rows[1].a, rows[1].b == nil, rows[2].a, rows[2].b }`),
    ).toEqual([1, true, 1, 2]);
  });

  describe("without a schema, column types are inferred", () => {
    const build = (text: string) =>
      lua(`out = csv.buildRows("${PATH}", "${text}",
        {{ tag = "expense", delimiter = "," }})`);

    test("a column of numbers becomes numbers", async () => {
      expect(await build("N\\n12\\n-3.5\\n1e3\\n\\n")).toEqual([
        expect.objectContaining({ n: 12 }),
        expect.objectContaining({ n: -3.5 }),
        expect.objectContaining({ n: 1000 }),
      ]);
    });

    test("empty cells don't stop a column being numeric", async () => {
      expect(
        await lua(`local rows = csv.buildRows("${PATH}", "N,X\\n,a\\n4,b\\n",
            {{ tag = "expense", delimiter = "," }})
          out = { rows[1].n == nil, rows[2].n }`),
      ).toEqual([true, 4]);
    });

    test("a column of true/false becomes booleans", async () => {
      expect(
        await lua(`local rows = csv.buildRows("${PATH}", "Paid\\nTRUE\\nfalse\\n",
            {{ tag = "expense", delimiter = "," }})
          out = { rows[1].paid, rows[2].paid }`),
      ).toEqual([true, false]);
    });

    test("one non-number keeps the whole column text", async () => {
      expect(
        await lua(`local rows = csv.buildRows("${PATH}", "N\\n1\\nn/a\\n",
            {{ tag = "expense", delimiter = "," }})
          out = { rows[1].n, rows[2].n }`),
      ).toEqual(["1", "n/a"]);
    });

    test("leading zeros keep a column text, so IDs and zip codes survive", async () => {
      expect(
        await lua(`local rows = csv.buildRows("${PATH}", "Zip\\n01234\\n2\\n",
            {{ tag = "expense", delimiter = "," }})
          out = { rows[1].zip, rows[2].zip }`),
      ).toEqual(["01234", "2"]);
    });

    test("0 and 0.5 are still numbers", async () => {
      expect(
        await lua(`local rows = csv.buildRows("${PATH}", "N\\n0\\n0.5\\n",
            {{ tag = "expense", delimiter = "," }})
          out = { rows[1].n, rows[2].n }`),
      ).toEqual([0, 0.5]);
    });

    test("hex and padded numbers are not numbers", async () => {
      expect(
        await lua(`local rows = csv.buildRows("${PATH}", "N\\n0x10\\n 12\\n",
            {{ tag = "expense", delimiter = "," }})
          out = { rows[1].n, rows[2].n }`),
      ).toEqual(["0x10", " 12"]);
    });

    test("a column the schema declares is never inferred", async () => {
      tags = {
        expense: {
          schema: { type: "object", properties: { zip: { type: "string" } } },
        },
      };
      expect(
        await lua(`local rows = csv.buildRows("${PATH}", "Zip,N\\n1234,5\\n",
            {{ tag = "expense", delimiter = "," }})
          out = { rows[1].zip, rows[1].n }`),
      ).toEqual(["1234", 5]);
    });
  });

  test("several tags: the first sorted is tag, the rest are tags, schemas combine", async () => {
    tags = { bank: {}, expense: { schema: expenseSchema } };
    expect(
      await lua(`local r = csv.buildRows("${PATH}", "Amount\\n5\\n", {
          { tag = "bank", delimiter = "," },
          { tag = "expense", delimiter = "," } })[1]
        out = { r.tag, r.tags, r.amount, r.itags }`),
    ).toEqual(["bank", ["expense"], 5, ["bank", "expense"]]);
  });

  test("header-only and empty text yield no rows", async () => {
    expect(
      await lua(`out = #csv.buildRows("${PATH}", "A,B\\n",
          {{ tag = "expense", delimiter = "," }})`),
    ).toBe(0);
    expect(
      await lua(`out = #csv.buildRows("${PATH}", "",
          {{ tag = "expense", delimiter = "," }})`),
    ).toBe(0);
  });
});

describe("indexing CSV files", () => {
  const PATH = "Data/Bank/jan.csv";
  const claim = () => {
    tags = {
      expense: {
        csv: { files: ["Data/Bank/*.csv"] },
        schema: { type: "object", properties: { amount: { type: "number" } } },
      },
    };
  };

  test("indexFile indexes the rows of a claimed CSV under its path", async () => {
    claim();
    expect(
      await lua(`files["${PATH}"] = "Amount\\n12.5\\n"
        csv.indexFile("${PATH}")
        local c = calls[#calls]
        out = { c[1], c[2], #c[3], c[3][1].amount }`),
    ).toEqual(["index", PATH, 2, 12.5]);
  });

  test("indexFile records the claim the rows were indexed under", async () => {
    claim();
    const status = await lua(`files["${PATH}"] = "Amount\\n1\\n2\\n"
      csv.indexFile("${PATH}")
      local objs = calls[#calls][3]
      out = objs[#objs]`);
    expect(status).toMatchObject({
      tag: "csv-file",
      ref: `${PATH}@csv`,
      file: PATH,
      rows: 2,
    });
    expect(status.claim).toEqual(
      await lua(`out = csv.claimFingerprint(csv.declarationsFor("${PATH}"))`),
    );
  });

  test("indexFile does not read unclaimed or non-CSV files", async () => {
    claim();
    expect(
      await lua(`files["Other/x.csv"] = "a\\n1"
        files["Data/Bank/notes.txt"] = "a\\n1"
        csv.indexFile("Other/x.csv")
        csv.indexFile("Data/Bank/notes.txt")
        out = #calls`),
    ).toBe(0);
  });

  test("indexFile matches the .csv extension case-insensitively", async () => {
    tags = { expense: { csv: { files: ["Data/*"] } } };
    expect(
      await lua(`files["Data/JAN.CSV"] = "a\\n1"
        csv.indexFile("Data/JAN.CSV")
        out = calls[#calls][1]`),
    ).toBe("index");
  });

  test("indexFile with a bad delimiter logs and indexes nothing", async () => {
    tags = {
      expense: { csv: { files: ["Data/Bank/*.csv"], delimiter: "tab" } },
    };
    expect(
      await lua(`files["${PATH}"] = "a\\tb\\n1\\t2"
        csv.indexFile("${PATH}")
        out = calls[#calls][1]`),
    ).toBe("read");
  });

  test("indexFile logs and swallows errors", async () => {
    claim();
    expect(
      await lua(`csv.indexFile("${PATH}") -- not in files: readDocument fails
        out = { #calls, calls[1][1] }`),
    ).toEqual([1, "read"]);
  });

  test("the document:index listener indexes claimed CSVs", async () => {
    claim();
    expect(
      await lua(`files["${PATH}"] = "a\\n1"
        listeners["document:index"]({ name = "document:index", data = "${PATH}" })
        out = calls[#calls][1]`),
    ).toBe("index");
  });

  test("the listener reads nothing when no tag declares CSV files", async () => {
    tags = { book: { schema: { type: "object" } } };
    expect(
      await lua(`files["${PATH}"] = "a\\n1"
        listeners["document:index"]({ name = "document:index", data = "${PATH}" })
        out = #calls`),
    ).toBe(0);
  });

  test("CSV: Reindex clears, restores file meta and reindexes each CSV", async () => {
    claim();
    expect(
      await lua(`files["${PATH}"] = "a\\n1"
        files["Data/Bank/notes.txt"] = "x"
        commands["CSV: Reindex"]()
        local log = {}
        for _, c in ipairs(calls) do
          if c[1] == "index" then
            table.insert(log, "index " .. c[2] .. " " .. (c[3][1].tag or "?"))
          else
            table.insert(log, c[1] .. " " .. c[2])
          end
        end
        out = log`),
    ).toEqual([
      `clear ${PATH}`,
      `index ${PATH} document`,
      `read ${PATH}`,
      `index ${PATH} expense`,
      "flash Reindexed 1 CSV files",
    ]);
  });
});

describe("csv.reconcile", () => {
  const PATH = "Data/Bank/jan.csv";
  const expense = (properties: Record<string, unknown> = {}) => ({
    csv: { files: ["Data/Bank/*.csv"] },
    schema: { type: "object", properties },
  });
  /** Indexes PATH under the current tags, as the index writer would have. */
  const indexedNow = () =>
    run(`files["${PATH}"] = "Amount\\n1\\n"
      csv.indexFile("${PATH}")
      local objs = calls[#calls][3]
      csvFiles = { objs[#objs] }
      calls = {}`);
  const reconcile = () =>
    lua(`local n = csv.reconcile()
      local log = {}
      for _, c in ipairs(calls) do table.insert(log, c[1] .. " " .. c[2]) end
      out = { n, #log > 0 and log or "none" }`);

  test("indexes a CSV that was there before a tag claimed it", async () => {
    await run(`files["${PATH}"] = "Amount\\n1\\n"`);
    tags = { expense: expense() };
    expect(await reconcile()).toEqual([
      1,
      [`clear ${PATH}`, `index ${PATH}`, `read ${PATH}`, `index ${PATH}`],
    ]);
  });

  test("leaves a file alone while its claim is unchanged", async () => {
    tags = { expense: expense() };
    await indexedNow();
    // A glob change that still claims the file doesn't change its rows
    tags = { expense: { ...expense(), csv: { files: ["Data/**/*.csv"] } } };
    expect(await reconcile()).toEqual([0, "none"]);
  });

  test("reindexes a file when a claiming tag's schema changes", async () => {
    tags = { expense: expense() };
    await indexedNow();
    tags = { expense: expense({ amount: { type: "string" } }) };
    expect((await reconcile())[0]).toBe(1);
  });

  test("reindexes a file when another tag starts claiming it", async () => {
    tags = { expense: expense() };
    await indexedNow();
    tags = { expense: expense(), bank: expense() };
    expect((await reconcile())[0]).toBe(1);
  });

  test("clears the rows of a file no tag claims any more", async () => {
    tags = { expense: expense() };
    await indexedNow();
    tags = {};
    expect(await reconcile()).toEqual([1, [`clear ${PATH}`, `index ${PATH}`]]);
  });

  test("ignores CSVs that were never claimed and other files", async () => {
    tags = { expense: expense() };
    await run(`files["Other/x.csv"] = "a\\n1"
      files["Data/Bank/notes.txt"] = "x"`);
    expect(await reconcile()).toEqual([0, "none"]);
  });

  test("the index:scriptsLoaded listener does nothing without declarations or indexed CSVs", async () => {
    tags = { book: { schema: { type: "object" } } };
    expect(
      await lua(`files["${PATH}"] = "a\\n1"
        listeners["index:scriptsLoaded"]({ name = "index:scriptsLoaded" })
        out = #calls`),
    ).toBe(0);
  });

  test("the index:scriptsLoaded listener clears rows after the last declaration goes", async () => {
    tags = { expense: expense() };
    await indexedNow();
    tags = {};
    expect(
      await lua(`listeners["index:scriptsLoaded"]({ name = "index:scriptsLoaded" })
        out = calls[1][1]`),
    ).toBe("clear");
  });
});
