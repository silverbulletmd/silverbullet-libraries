import { describe, expect, test } from "vitest";
import {
  computePinchTransform,
  createCanvasSession,
  createPointerTracker,
  mergeCanvas,
  parseCanvas,
  serializeCanvas,
} from "../src/canvas/editor.ts";
import type {
  CanvasDocument,
  CanvasEdge,
  CanvasTextNode,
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
    width: 240,
    height: 120,
    text: `Card ${id}`,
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
    fromSide: "right",
    toNode,
    toSide: "left",
    ...overrides,
  };
}

function serializeDoc(doc: CanvasDocument): string {
  return serializeCanvas(doc);
}

describe("editor module re-exports", () => {
  test("re-exports parseCanvas, serializeCanvas, and mergeCanvas", () => {
    expect(typeof parseCanvas).toBe("function");
    expect(typeof serializeCanvas).toBe("function");
    expect(typeof mergeCanvas).toBe("function");
  });
});

describe("createCanvasSession undo/redo and mutations", () => {
  test("supports undo and redo across addNode, moveNodes, updateNode, addEdge, and deleteSelection", () => {
    const session = createCanvasSession(serializeDoc({ nodes: [], edges: [] }));
    expect(session.isDirty()).toBe(false);
    expect(session.canUndo()).toBe(false);
    expect(session.canRedo()).toBe(false);

    const n1 = session.addNode(
      makeTextNode("n1", { x: 10, y: 20, text: "One" }),
    );
    const n2 = session.addNode(
      makeTextNode("n2", { x: 300, y: 20, text: "Two" }),
    );
    expect(n1).not.toBeNull();
    expect(n2).not.toBeNull();
    expect(session.getCanvas().nodes).toHaveLength(2);
    expect(session.isDirty()).toBe(true);

    session.moveNodes([{ id: "n1", x: 50, y: 80 }]);
    expect(session.getCanvas().nodes.find((n) => n.id === "n1")).toMatchObject({
      x: 50,
      y: 80,
    });

    session.updateNode("n1", { text: "Updated One" });
    expect(
      (session.getCanvas().nodes.find((n) => n.id === "n1") as CanvasTextNode)
        .text,
    ).toBe("Updated One");

    const edge = session.addEdge(
      makeEdge("e1", "n1", "n2", { label: "links" }),
    );
    expect(edge).not.toBeNull();
    expect(session.getCanvas().edges).toHaveLength(1);

    session.setSelection({ kind: "nodes", ids: ["n2"] });
    expect(session.deleteSelection()).toBe(true);
    expect(session.getCanvas().nodes).toHaveLength(1);
    expect(session.getCanvas().edges).toHaveLength(0);

    // Undo deleteSelection -> n2 and e1 restored
    expect(session.undo()).toBe(true);
    expect(session.getCanvas().nodes).toHaveLength(2);
    expect(session.getCanvas().edges).toHaveLength(1);

    // Undo addEdge
    expect(session.undo()).toBe(true);
    expect(session.getCanvas().edges).toHaveLength(0);

    // Undo updateNode
    expect(session.undo()).toBe(true);
    expect(
      (session.getCanvas().nodes.find((n) => n.id === "n1") as CanvasTextNode)
        .text,
    ).toBe("One");

    // Undo moveNodes
    expect(session.undo()).toBe(true);
    expect(session.getCanvas().nodes.find((n) => n.id === "n1")).toMatchObject({
      x: 10,
      y: 20,
    });

    // Redo moveNodes and updateNode
    expect(session.canRedo()).toBe(true);
    expect(session.redo()).toBe(true);
    expect(session.getCanvas().nodes.find((n) => n.id === "n1")).toMatchObject({
      x: 50,
      y: 80,
    });

    expect(session.redo()).toBe(true);
    expect(
      (session.getCanvas().nodes.find((n) => n.id === "n1") as CanvasTextNode)
        .text,
    ).toBe("Updated One");

    // New mutation clears redo stack
    session.addNode(makeTextNode("n3", { x: 600, y: 20 }));
    expect(session.canRedo()).toBe(false);
    expect(session.redo()).toBe(false);
  });

  test("caps undo history at 100 snapshots by default", () => {
    const session = createCanvasSession(
      serializeDoc({ nodes: [makeTextNode("n1")], edges: [] }),
    );
    for (let i = 1; i <= 115; i++) {
      session.moveNodes([{ id: "n1", x: i * 10, y: 0 }]);
    }
    let undoCount = 0;
    while (session.undo()) {
      undoCount++;
    }
    expect(undoCount).toBe(100);
  });

  test("rejects self-loop edges and prunes all attached edges when deleting a node", () => {
    const initial = serializeDoc({
      nodes: [
        makeTextNode("a", { x: 0, y: 0 }),
        makeTextNode("b", { x: 300, y: 0 }),
        makeTextNode("c", { x: 600, y: 0 }),
      ],
      edges: [
        makeEdge("e-ab", "a", "b"),
        makeEdge("e-bc", "b", "c"),
        makeEdge("e-ac", "a", "c"),
      ],
    });
    const session = createCanvasSession(initial);

    // Self-loop must be rejected
    expect(session.addEdge(makeEdge("e-self", "a", "a"))).toBeNull();
    // Missing endpoint must be rejected
    expect(
      session.addEdge(makeEdge("e-missing", "a", "nonexistent")),
    ).toBeNull();
    expect(session.getCanvas().edges).toHaveLength(3);

    // Deleting node "b" prunes both incoming (e-ab) and outgoing (e-bc), keeping e-ac
    session.setSelection({ kind: "nodes", ids: ["b"] });
    expect(session.deleteSelection()).toBe(true);
    expect(session.getCanvas().nodes.map((n) => n.id)).toEqual(["a", "c"]);
    expect(session.getCanvas().edges.map((e) => e.id)).toEqual(["e-ac"]);
  });

  test("blocks edits on corrupt initial JSON and preserves raw text", () => {
    const raw = "{ not valid json";
    const session = createCanvasSession(raw);
    expect(session.isCorrupt()).toBe(true);
    expect(session.getParseError()).toBeTruthy();
    expect(session.getText()).toBe(raw);
    expect(session.addNode(makeTextNode("n1"))).toBeNull();
    expect(session.isDirty()).toBe(false);
  });
});

describe("touch vs pen pointer tracking and pinch zoom", () => {
  test("adding a pen pointer while a touch pointer is active does NOT enter pinch-zoom", () => {
    const tracker = createPointerTracker();
    tracker.down(1, "touch", 100, 100);
    expect(tracker.isPinching()).toBe(false);

    tracker.down(2, "pen", 200, 200);
    expect(tracker.isPinching()).toBe(false);
    expect(tracker.getPinchPair()).toBeNull();
    expect(tracker.hasActivePen()).toBe(true);

    // Even if a second palm/finger touch lands while pen is active, do not hijack stylus drag
    tracker.down(3, "touch", 140, 180);
    expect(tracker.isPinching()).toBe(false);
    expect(tracker.getPinchPair()).toBeNull();

    // Once pen lifts, two active touch pointers can pinch
    tracker.up(2);
    expect(tracker.hasActivePen()).toBe(false);
    expect(tracker.isPinching()).toBe(true);
    const pair = tracker.getPinchPair();
    expect(pair).not.toBeNull();
    expect(pair?.[0].pointerType).toBe("touch");
    expect(pair?.[1].pointerType).toBe("touch");
  });

  test("two touch pointers compute pinch scale and pan around midpoint", () => {
    const vp = { x: 100, y: 50, scale: 1 };
    // Distance doubles from 100 to 200 around midpoint (200, 100) -> shifted to (220, 130)
    const next = computePinchTransform(
      vp,
      { x: 150, y: 100 },
      { x: 250, y: 100 },
      { x: 120, y: 130 },
      { x: 320, y: 130 },
    );

    expect(next.scale).toBeCloseTo(2, 5);
    // World point under previous midpoint (200, 100) is ((200 - 100) / 1, (100 - 50) / 1) = (100, 50)
    // Under new scale=2 and new midpoint (220, 130), next.x = 220 - 100*2 = 20, next.y = 130 - 50*2 = 30
    expect(next.x).toBeCloseTo(20, 5);
    expect(next.y).toBeCloseTo(30, 5);
  });

  test("alternating single-pointer pinch moves do not replay stale deltas", () => {
    const tracker = createPointerTracker();
    let vp = { x: 0, y: 0, scale: 1 };

    // Two fingers start 100px apart at (100, 100) and (200, 100)
    tracker.down(1, "touch", 100, 100);
    tracker.down(2, "touch", 200, 100);
    tracker.commitPinchStep();

    const step = () => {
      const pair = tracker.getPinchPair();
      expect(pair).not.toBeNull();
      if (!pair) return;
      const [p1, p2] = pair;
      vp = computePinchTransform(
        vp,
        { x: p1.prevX, y: p1.prevY },
        { x: p2.prevX, y: p2.prevY },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
      );
      tracker.commitPinchStep();
    };

    // Finger 1 moves left by 50 -> distance 150 (1.5x)
    tracker.move(1, 50, 100);
    step();
    expect(vp.scale).toBeCloseTo(1.5, 5);

    // Finger 2 moves right by 50 -> distance 200 (2.0x total, NOT 2.0 * 1.5!)
    tracker.move(2, 250, 100);
    step();
    expect(vp.scale).toBeCloseTo(2.0, 5);

    // Finger 2 moves again with zero net change from finger 1 -> distance 250 (2.5x total)
    tracker.move(2, 300, 100);
    step();
    expect(vp.scale).toBeCloseTo(2.5, 5);
  });

  test("computePinchTransform clamps scale within min and max bounds", () => {
    const vp = { x: 0, y: 0, scale: 1 };
    const zoomedOut = computePinchTransform(
      vp,
      { x: 0, y: 0 },
      { x: 200, y: 0 },
      { x: 99, y: 0 },
      { x: 101, y: 0 },
      0.1,
      4,
    );
    expect(zoomedOut.scale).toBe(0.1);

    const zoomedIn = computePinchTransform(
      vp,
      { x: 99, y: 0 },
      { x: 101, y: 0 },
      { x: 0, y: 0 },
      { x: 200, y: 0 },
      0.1,
      4,
    );
    expect(zoomedIn.scale).toBe(4);
  });
});

describe("applyExternalText", () => {
  test("merges when dirty on same path, updates base, stays dirty, and preserves viewport", () => {
    const baseDoc: CanvasDocument = {
      nodes: [
        makeTextNode("n1", { x: 0, y: 0, text: "Original" }),
        makeTextNode("n2", { x: 300, y: 0, text: "Remote target" }),
      ],
      edges: [],
    };
    const session = createCanvasSession(serializeDoc(baseDoc));
    session.setViewport({ x: -120, y: 45, scale: 1.5 });

    // Local edit modifies n1
    session.updateNode("n1", { text: "Local edit" });
    expect(session.isDirty()).toBe(true);

    // Remote edit modifies n2 and adds n3
    const remoteDoc: CanvasDocument = {
      nodes: [
        makeTextNode("n1", { x: 0, y: 0, text: "Original" }),
        makeTextNode("n2", { x: 300, y: 0, text: "Remote edit" }),
        makeTextNode("n3", { x: 600, y: 0, text: "Added remotely" }),
      ],
      edges: [],
    };

    const result = session.applyExternalText(serializeDoc(remoteDoc), true);
    expect(result).toEqual({ merged: true });
    expect(session.isDirty()).toBe(true);
    expect(session.getViewport()).toEqual({ x: -120, y: 45, scale: 1.5 });

    const nodes = session.getCanvas().nodes as CanvasTextNode[];
    expect(nodes.find((n) => n.id === "n1")?.text).toBe("Local edit");
    expect(nodes.find((n) => n.id === "n2")?.text).toBe("Remote edit");
    expect(nodes.find((n) => n.id === "n3")?.text).toBe("Added remotely");

    // Subsequent remote edit deleting n3 should cleanly merge against updated base
    const remoteDoc2: CanvasDocument = {
      nodes: [
        makeTextNode("n1", { x: 0, y: 0, text: "Original" }),
        makeTextNode("n2", { x: 300, y: 0, text: "Remote edit" }),
      ],
      edges: [],
    };
    const result2 = session.applyExternalText(serializeDoc(remoteDoc2), true);
    expect(result2).toEqual({ merged: true });
    expect(session.getCanvas().nodes.map((n) => n.id)).toEqual(["n1", "n2"]);
  });

  test("replaces canvas when clean on same path and preserves viewport", () => {
    const baseDoc: CanvasDocument = {
      nodes: [makeTextNode("n1", { text: "Before" })],
      edges: [],
    };
    const session = createCanvasSession(serializeDoc(baseDoc));
    session.setViewport({ x: 80, y: -30, scale: 0.75 });

    const remoteDoc: CanvasDocument = {
      nodes: [makeTextNode("n1", { text: "After" })],
      edges: [],
    };
    const result = session.applyExternalText(serializeDoc(remoteDoc), true);
    expect(result).toEqual({ merged: false });
    expect(session.isDirty()).toBe(false);
    expect(session.getViewport()).toEqual({ x: 80, y: -30, scale: 0.75 });
    expect((session.getCanvas().nodes[0] as CanvasTextNode).text).toBe("After");
  });

  test("rejects corrupt JSON on same path without wiping current canvas or viewport", () => {
    const baseDoc: CanvasDocument = {
      nodes: [makeTextNode("n1", { text: "Safe" })],
      edges: [],
    };
    const session = createCanvasSession(serializeDoc(baseDoc));
    session.setViewport({ x: 42, y: 24, scale: 1.2 });

    const result = session.applyExternalText("{ broken", true);
    expect(result.merged).toBe(false);
    expect(result.error).toBeTruthy();
    expect(session.isCorrupt()).toBe(false);
    expect(session.getCanvas().nodes).toHaveLength(1);
    expect((session.getCanvas().nodes[0] as CanvasTextNode).text).toBe("Safe");
    expect(session.getViewport()).toEqual({ x: 42, y: 24, scale: 1.2 });
  });

  test("enters corrupt state when applying corrupt JSON on a different path", () => {
    const baseDoc: CanvasDocument = {
      nodes: [makeTextNode("n1", { text: "Old canvas" })],
      edges: [],
    };
    const session = createCanvasSession(serializeDoc(baseDoc));

    const broken = "{ broken new file";
    const result = session.applyExternalText(broken, false);
    expect(result.merged).toBe(false);
    expect(result.error).toBeTruthy();
    expect(session.isCorrupt()).toBe(true);
    expect(session.getText()).toBe(broken);
    expect(session.getCanvas().nodes).toHaveLength(0);
    expect(session.addNode(makeTextNode("n2"))).toBeNull();
  });

  test("replaceDocument preserves undo history, marks dirty, and keeps base for 3-way merge", () => {
    const baseDoc: CanvasDocument = {
      nodes: [makeTextNode("n1", { text: "Original" })],
      edges: [],
    };
    const session = createCanvasSession(serializeDoc(baseDoc));
    const editedDoc: CanvasDocument = {
      nodes: [
        makeTextNode("n1", { text: "Edited in JSON" }),
        makeTextNode("n2", { text: "Added in JSON" }),
      ],
      edges: [],
    };

    expect(session.replaceDocument(editedDoc)).toBe(true);
    expect(session.isDirty()).toBe(true);
    expect(session.canUndo()).toBe(true);
    expect(session.getCanvas().nodes).toHaveLength(2);

    // 3-way merge still merges against original base
    const remoteDoc: CanvasDocument = {
      nodes: [
        makeTextNode("n1", { text: "Original" }),
        makeTextNode("n3", { text: "Added remotely" }),
      ],
      edges: [],
    };
    const mergeRes = session.applyExternalText(serializeDoc(remoteDoc), true);
    expect(mergeRes.merged).toBe(true);
    expect(session.getCanvas().nodes.map((n) => n.id)).toEqual([
      "n1",
      "n2",
      "n3",
    ]);

    // Undo restores pre-replaceDocument state
    expect(session.undo()).toBe(true);
    expect(session.getCanvas().nodes).toHaveLength(1);
    expect((session.getCanvas().nodes[0] as CanvasTextNode).text).toBe(
      "Original",
    );
  });

  test("primary touch pointerdown clears stale ghost touches so single-finger pan never pinches", () => {
    const tracker = createPointerTracker();
    // Stale touch whose pointerup was missed
    tracker.down(1, "touch", 50, 50, true);
    // New primary touch arrives — must clear the ghost touch #1
    tracker.down(2, "touch", 200, 200, true);
    expect(tracker.touchCount()).toBe(1);
    expect(tracker.isPinching()).toBe(false);

    // Genuine second finger (isPrimary = false) enters pinch mode
    tracker.down(3, "touch", 300, 200, false);
    expect(tracker.touchCount()).toBe(2);
    expect(tracker.isPinching()).toBe(true);
  });
});
