import { describe, expect, test } from "vitest";
import {
  anchorPoint,
  bezierEdgePath,
  computeFitViewport,
  findEnclosingGroups,
  nearestSide,
  nodesEnclosedByGroup,
} from "../src/canvas/geometry.ts";
import {
  type CanvasDocument,
  type CanvasEdge,
  type CanvasGroupNode,
  type CanvasNode,
  type CanvasTextNode,
  emptyCanvas,
  generateId,
  mergeCanvas,
  parseCanvas,
  serializeCanvas,
} from "../src/canvas/model.ts";

function makeTextNode(
  id: string,
  overrides: Partial<CanvasTextNode> = {},
): CanvasTextNode {
  return {
    id,
    type: "text",
    x: 0,
    y: 0,
    width: 200,
    height: 100,
    text: `Note ${id}`,
    ...overrides,
  };
}

function makeGroupNode(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  overrides: Partial<CanvasGroupNode> = {},
): CanvasGroupNode {
  return {
    id,
    type: "group",
    x,
    y,
    width,
    height,
    label: `Group ${id}`,
    ...overrides,
  };
}

function makeEdge(
  id: string,
  fromNode: string,
  toNode: string,
  overrides: Partial<CanvasEdge> = {},
): CanvasEdge {
  return {
    id,
    fromNode,
    toNode,
    ...overrides,
  };
}

describe("canvas model", () => {
  test("generateId produces 16 lowercase hex characters", () => {
    const ids = new Set<string>();
    for (let i = 0; i < 50; i++) {
      const id = generateId();
      expect(id).toMatch(/^[0-9a-f]{16}$/);
      ids.add(id);
    }
    expect(ids.size).toBe(50);
  });

  test("emptyCanvas returns empty nodes and edges", () => {
    expect(emptyCanvas()).toEqual({ nodes: [], edges: [] });
  });

  describe("parseCanvas", () => {
    test("treats empty and whitespace-only strings as empty canvas", () => {
      expect(parseCanvas("")).toEqual({
        ok: true,
        canvas: { nodes: [], edges: [] },
      });
      expect(parseCanvas("   \n\t  ")).toEqual({
        ok: true,
        canvas: { nodes: [], edges: [] },
      });
    });

    test("normalizes missing nodes or edges arrays to empty arrays", () => {
      const res = parseCanvas(JSON.stringify({ customMeta: 42 }));
      expect(res).toEqual({
        ok: true,
        canvas: { customMeta: 42, nodes: [], edges: [] },
      });
    });

    test("rejects invalid JSON without throwing", () => {
      const res = parseCanvas("{broken");
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.error.length).toBeGreaterThan(0);
      }
    });

    test("rejects non-object JSON values without throwing", () => {
      for (const input of ["[]", "null", "123", '"hello"', "true"]) {
        const res = parseCanvas(input);
        expect(res.ok).toBe(false);
        if (!res.ok) {
          expect(res.error.length).toBeGreaterThan(0);
        }
      }
    });

    test("rejects non-array nodes or edges without throwing", () => {
      expect(parseCanvas('{"nodes": {}}').ok).toBe(false);
      expect(parseCanvas('{"edges": "nope"}').ok).toBe(false);
    });
  });

  describe("serializeCanvas", () => {
    test("preserves unknown fields on top-level, nodes, and edges and rounds coordinates", () => {
      const doc: CanvasDocument = {
        nodes: [
          {
            id: "n1",
            type: "text",
            x: 10.6,
            y: -20.4,
            width: 199.5,
            height: 80.2,
            text: "Hello",
            color: "1",
            customNodeField: { nested: [1, 2] },
          },
          {
            id: "n2",
            type: "file",
            x: 300.1,
            y: 40.9,
            width: 250.4,
            height: 120.7,
            file: "notes/readme.md",
            subpath: "#intro",
          },
        ],
        edges: [
          {
            id: "e1",
            fromNode: "n1",
            toNode: "n2",
            fromSide: "right",
            toSide: "left",
            toEnd: "arrow",
            label: "links to",
            customEdgeField: "keep-me",
          },
        ],
        customTopLevel: "v1",
      };

      const serialized = serializeCanvas(doc);
      expect(serialized.endsWith("\n")).toBe(true);
      expect(serialized).toContain('\n  "nodes": [');

      const parsed = parseCanvas(serialized);
      expect(parsed.ok).toBe(true);
      if (!parsed.ok) return;

      expect(parsed.canvas.customTopLevel).toBe("v1");
      expect(parsed.canvas.nodes[0]).toEqual({
        id: "n1",
        type: "text",
        x: 11,
        y: -20,
        width: 200,
        height: 80,
        text: "Hello",
        color: "1",
        customNodeField: { nested: [1, 2] },
      });
      expect(parsed.canvas.nodes[1]).toEqual({
        id: "n2",
        type: "file",
        x: 300,
        y: 41,
        width: 250,
        height: 121,
        file: "notes/readme.md",
        subpath: "#intro",
      });
      expect(parsed.canvas.edges[0]).toEqual({
        id: "e1",
        fromNode: "n1",
        toNode: "n2",
        fromSide: "right",
        toSide: "left",
        toEnd: "arrow",
        label: "links to",
        customEdgeField: "keep-me",
      });
    });

    test("does not mutate the input canvas object", () => {
      const node = makeTextNode("n1", { x: 1.7, y: 2.3 });
      const doc: CanvasDocument = { nodes: [node], edges: [] };
      serializeCanvas(doc);
      expect(node.x).toBe(1.7);
      expect(node.y).toBe(2.3);
    });
  });

  describe("mergeCanvas", () => {
    test("keeps disjoint additions from both local and remote", () => {
      const base: CanvasDocument = {
        nodes: [makeTextNode("n1")],
        edges: [],
      };
      const local: CanvasDocument = {
        nodes: [makeTextNode("n1"), makeTextNode("n2", { x: 300 })],
        edges: [makeEdge("e1", "n1", "n2")],
      };
      const remote: CanvasDocument = {
        nodes: [makeTextNode("n1"), makeTextNode("n3", { y: 300 })],
        edges: [makeEdge("e2", "n1", "n3")],
      };

      const merged = mergeCanvas(base, local, remote);
      expect(merged.nodes.map((n) => n.id)).toEqual(["n1", "n2", "n3"]);
      expect(merged.edges.map((e) => e.id)).toEqual(["e1", "e2"]);
    });

    test("keeps disjoint moves and edits across different nodes", () => {
      const n1 = makeTextNode("n1", { x: 0, y: 0, text: "A" });
      const n2 = makeTextNode("n2", { x: 100, y: 100, text: "B" });
      const base: CanvasDocument = { nodes: [n1, n2], edges: [] };
      const local: CanvasDocument = {
        nodes: [{ ...n1, x: 50, y: 60 }, n2],
        edges: [],
      };
      const remote: CanvasDocument = {
        nodes: [n1, { ...n2, text: "B updated" }],
        edges: [],
      };

      const merged = mergeCanvas(base, local, remote);
      expect(merged.nodes).toEqual([
        { ...n1, x: 50, y: 60 },
        { ...n2, text: "B updated" },
      ]);
    });

    test("merges different fields edited on the same node (local moves x/y, remote edits text)", () => {
      const n1 = makeTextNode("n1", { x: 0, y: 0, text: "Original" });
      const base: CanvasDocument = { nodes: [n1], edges: [] };
      const local: CanvasDocument = {
        nodes: [{ ...n1, x: 120, y: 80 }],
        edges: [],
      };
      const remote: CanvasDocument = {
        nodes: [{ ...n1, text: "Remote text", color: "4" }],
        edges: [],
      };

      const merged = mergeCanvas(base, local, remote);
      expect(merged.nodes).toEqual([
        { ...n1, x: 120, y: 80, text: "Remote text", color: "4" },
      ]);
    });

    test("local wins on same-field conflict", () => {
      const n1 = makeTextNode("n1", { text: "Base", x: 0 });
      const base: CanvasDocument = { nodes: [n1], edges: [] };
      const local: CanvasDocument = {
        nodes: [{ ...n1, text: "Local wins", x: 10 }],
        edges: [],
      };
      const remote: CanvasDocument = {
        nodes: [{ ...n1, text: "Remote loses", x: 99 }],
        edges: [],
      };

      const merged = mergeCanvas(base, local, remote);
      expect(merged.nodes[0]).toEqual({
        ...n1,
        text: "Local wins",
        x: 10,
      });
    });

    test("deletes node when deleted on one side and untouched on the other", () => {
      const n1 = makeTextNode("n1");
      const n2 = makeTextNode("n2");
      const base: CanvasDocument = { nodes: [n1, n2], edges: [] };
      const local: CanvasDocument = { nodes: [n1, n2], edges: [] };
      const remote: CanvasDocument = { nodes: [n1], edges: [] };

      const merged = mergeCanvas(base, local, remote);
      expect(merged.nodes.map((n) => n.id)).toEqual(["n1"]);

      const mergedReverse = mergeCanvas(base, remote, local);
      expect(mergedReverse.nodes.map((n) => n.id)).toEqual(["n1"]);
    });

    test("modify wins over delete in either direction", () => {
      const n1 = makeTextNode("n1", { text: "Original" });
      const base: CanvasDocument = { nodes: [n1], edges: [] };
      const modified: CanvasDocument = {
        nodes: [{ ...n1, text: "Edited" }],
        edges: [],
      };
      const deleted: CanvasDocument = { nodes: [], edges: [] };

      // Local modified, remote deleted -> keep local's modified node
      expect(mergeCanvas(base, modified, deleted).nodes).toEqual([
        { ...n1, text: "Edited" },
      ]);

      // Local deleted, remote modified -> keep remote's modified node
      expect(mergeCanvas(base, deleted, modified).nodes).toEqual([
        { ...n1, text: "Edited" },
      ]);
    });

    test("prunes dangling edges when an endpoint node is deleted on remote", () => {
      const n1 = makeTextNode("n1");
      const n2 = makeTextNode("n2");
      const e1 = makeEdge("e1", "n1", "n2");
      const base: CanvasDocument = { nodes: [n1, n2], edges: [e1] };
      // Local adds a new edge to n2 while untouched n2 is deleted on remote
      const local: CanvasDocument = {
        nodes: [n1, n2],
        edges: [e1, makeEdge("e2", "n2", "n1")],
      };
      const remote: CanvasDocument = {
        nodes: [n1],
        edges: [],
      };

      const merged = mergeCanvas(base, local, remote);
      expect(merged.nodes.map((n) => n.id)).toEqual(["n1"]);
      expect(merged.edges).toEqual([]);
    });
  });
});

describe("canvas geometry", () => {
  test("findEnclosingGroups returns groups outermost to innermost and excludes self", () => {
    const outer = makeGroupNode("outer", 0, 0, 600, 600);
    const middle = makeGroupNode("middle", 50, 50, 400, 400);
    const inner = makeGroupNode("inner", 100, 100, 200, 200);
    const outside = makeGroupNode("outside", 700, 0, 200, 200);
    const node = makeTextNode("n1", { x: 150, y: 150, width: 100, height: 80 });

    const groups = [inner, outside, outer, middle];
    expect(findEnclosingGroups(node, groups).map((g) => g.id)).toEqual([
      "outer",
      "middle",
      "inner",
    ]);

    // Excludes self when passed a group node
    expect(findEnclosingGroups(inner, groups).map((g) => g.id)).toEqual([
      "outer",
      "middle",
    ]);
  });

  test("nodesEnclosedByGroup returns all non-self nodes whose center lies inside group", () => {
    const group = makeGroupNode("g1", 0, 0, 300, 300);
    const inside = makeTextNode("inside", {
      x: 50,
      y: 50,
      width: 100,
      height: 100,
    });
    // Center at (300, 150) — on boundary (inclusive)
    const onEdge = makeTextNode("onEdge", {
      x: 250,
      y: 100,
      width: 100,
      height: 100,
    });
    // Center at (350, 150) — outside
    const outside = makeTextNode("outside", {
      x: 300,
      y: 100,
      width: 100,
      height: 100,
    });

    const nodes: CanvasNode[] = [group, inside, onEdge, outside];
    expect(nodesEnclosedByGroup(group, nodes).map((n) => n.id)).toEqual([
      "inside",
      "onEdge",
    ]);
  });

  test("anchorPoint computes exact midpoint of each side", () => {
    const node = makeTextNode("n1", { x: 100, y: 200, width: 80, height: 40 });
    expect(anchorPoint(node, "top")).toEqual({ x: 140, y: 200 });
    expect(anchorPoint(node, "right")).toEqual({ x: 180, y: 220 });
    expect(anchorPoint(node, "bottom")).toEqual({ x: 140, y: 240 });
    expect(anchorPoint(node, "left")).toEqual({ x: 100, y: 220 });
  });

  test("nearestSide chooses facing sides based on relative position", () => {
    const center = makeTextNode("c", { x: 0, y: 0, width: 100, height: 100 });
    const right = makeTextNode("r", { x: 300, y: 20, width: 100, height: 100 });
    const left = makeTextNode("l", { x: -300, y: 0, width: 100, height: 100 });
    const below = makeTextNode("b", { x: 10, y: 300, width: 100, height: 100 });
    const above = makeTextNode("a", {
      x: 0,
      y: -300,
      width: 100,
      height: 100,
    });

    expect(nearestSide(center, right)).toEqual({
      fromSide: "right",
      toSide: "left",
    });
    expect(nearestSide(center, left)).toEqual({
      fromSide: "left",
      toSide: "right",
    });
    expect(nearestSide(center, below)).toEqual({
      fromSide: "bottom",
      toSide: "top",
    });
    expect(nearestSide(center, above)).toEqual({
      fromSide: "top",
      toSide: "bottom",
    });
  });

  test("bezierEdgePath produces valid SVG cubic bezier path and midpoint label coordinates", () => {
    const res = bezierEdgePath(
      { x: 0, y: 0 },
      "right",
      { x: 200, y: 0 },
      "left",
    );
    expect(res.d).toMatch(/^M 0 0 C /);
    expect(res.d).toMatch(/200 0$/);
    expect(res.labelX).toBeCloseTo(100, 5);
    expect(res.labelY).toBeCloseTo(0, 5);

    const curved = bezierEdgePath(
      { x: 0, y: 0 },
      "bottom",
      { x: 100, y: 200 },
      "top",
    );
    expect(curved.d).toMatch(/^M 0 0 C /);
    expect(curved.labelX).toBeCloseTo(50, 5);
    expect(curved.labelY).toBeCloseTo(100, 5);
  });

  test("computeFitViewport handles empty and populated canvases", () => {
    expect(computeFitViewport([], 800, 600)).toEqual({ x: 0, y: 0, scale: 1 });

    // Single small node fits at scale 1 and is centered
    const smallNode = makeTextNode("n1", {
      x: 0,
      y: 0,
      width: 100,
      height: 100,
    });
    expect(computeFitViewport([smallNode], 800, 600, 40)).toEqual({
      x: 350,
      y: 250,
      scale: 1,
    });

    // Large layout scales down to fit within padding
    const nodes = [
      makeTextNode("a", { x: 0, y: 0, width: 200, height: 100 }),
      makeTextNode("b", { x: 1400, y: 1100, width: 200, height: 100 }),
    ];
    const vp = computeFitViewport(nodes, 880, 680, 40);
    expect(vp.scale).toBeCloseTo(0.5, 5);
    expect(vp.x).toBeCloseTo(40, 5);
    expect(vp.y).toBeCloseTo(40, 5);
  });
});
