import {
  type CanvasDocument,
  type CanvasEdge,
  type CanvasNode,
  emptyCanvas,
  mergeCanvas,
  parseCanvas,
  serializeCanvas,
} from "./model.ts";
import { clamp, MAX_SCALE, MIN_SCALE, type ViewportState } from "./pointer.ts";
import type { SelectionState } from "./render.ts";

export type CanvasSessionOptions = {
  readOnly?: boolean;
  maxHistory?: number;
};

export type CanvasSession = {
  getCanvas(): CanvasDocument;
  getText(): string;
  isDirty(): boolean;
  isCorrupt(): boolean;
  getParseError(): string | undefined;
  getViewport(): ViewportState;
  setViewport(vp: ViewportState): void;
  getSelection(): SelectionState;
  setSelection(sel: SelectionState): void;
  pushSnapshot(): void;
  replaceDocument(doc: CanvasDocument): boolean;
  addNode(node: CanvasNode): CanvasNode | null;
  updateNode(
    id: string,
    patch: Partial<CanvasNode>,
    recordHistory?: boolean,
  ): boolean;
  replaceNode(
    id: string,
    nextNode: CanvasNode,
    recordHistory?: boolean,
  ): boolean;
  moveNodes(
    positions: Array<{ id: string; x: number; y: number }>,
    recordHistory?: boolean,
  ): boolean;
  resizeNode(
    id: string,
    rect: { x: number; y: number; width: number; height: number },
    recordHistory?: boolean,
  ): boolean;
  addEdge(edge: CanvasEdge): CanvasEdge | null;
  updateEdge(
    id: string,
    patch: Partial<CanvasEdge>,
    recordHistory?: boolean,
  ): boolean;
  deleteSelection(): boolean;
  deleteNodes(ids: string[]): boolean;
  deleteEdge(id: string): boolean;
  canUndo(): boolean;
  canRedo(): boolean;
  undo(): boolean;
  redo(): boolean;
  markSaved(savedCanvas?: CanvasDocument): void;
  applyExternalText(
    text: string,
    samePath: boolean,
  ): { merged: boolean; error?: string };
};

const DEFAULT_MAX_HISTORY = 100;

export function createCanvasSession(
  initialText: string,
  options: CanvasSessionOptions = {},
): CanvasSession {
  const readOnly = options.readOnly ?? false;
  const maxHistory = options.maxHistory ?? DEFAULT_MAX_HISTORY;

  const initialParse = parseCanvas(initialText);
  let corrupt = !initialParse.ok;
  let parseError = initialParse.ok ? undefined : initialParse.error;
  let rawCorruptText = initialParse.ok ? "" : initialText;

  let base: CanvasDocument = initialParse.ok
    ? structuredClone(initialParse.canvas)
    : emptyCanvas();
  let canvas: CanvasDocument = structuredClone(base);
  let dirty = false;
  let viewport: ViewportState = { x: 0, y: 0, scale: 1 };
  let selection: SelectionState = { kind: "none" };
  let undoStack: CanvasDocument[] = [];
  let redoStack: CanvasDocument[] = [];

  function canMutate(): boolean {
    return !readOnly && !corrupt;
  }

  function pushSnapshot(): void {
    if (!canMutate()) return;
    undoStack.push(structuredClone(canvas));
    if (undoStack.length > maxHistory) {
      undoStack.shift();
    }
    redoStack = [];
  }

  function pruneSelection(): void {
    if (selection.kind === "nodes") {
      const nodeIds = new Set(canvas.nodes.map((n) => n.id));
      const kept = selection.ids.filter((id) => nodeIds.has(id));
      selection =
        kept.length > 0 ? { kind: "nodes", ids: kept } : { kind: "none" };
    } else if (selection.kind === "edge") {
      const selectedEdgeId = selection.id;
      if (!canvas.edges.some((e) => e.id === selectedEdgeId)) {
        selection = { kind: "none" };
      }
    }
  }

  function resetToDocument(doc: CanvasDocument): void {
    corrupt = false;
    parseError = undefined;
    rawCorruptText = "";
    base = structuredClone(doc);
    canvas = structuredClone(doc);
    dirty = false;
    undoStack = [];
    redoStack = [];
    selection = { kind: "none" };
  }

  return {
    getCanvas: () => canvas,
    getText: () => (corrupt ? rawCorruptText : serializeCanvas(canvas)),
    isDirty: () => dirty,
    isCorrupt: () => corrupt,
    getParseError: () => parseError,
    getViewport: () => ({ ...viewport }),

    setViewport(vp: ViewportState): void {
      viewport = {
        x: vp.x,
        y: vp.y,
        scale: clamp(vp.scale, MIN_SCALE, MAX_SCALE),
      };
    },

    getSelection: () => selection,
    setSelection(sel: SelectionState): void {
      selection = sel;
    },

    pushSnapshot,

    replaceDocument(doc: CanvasDocument): boolean {
      if (readOnly) return false;
      if (!corrupt) {
        pushSnapshot();
      } else {
        corrupt = false;
        parseError = undefined;
        rawCorruptText = "";
      }
      canvas = structuredClone(doc);
      dirty = true;
      pruneSelection();
      return true;
    },

    addNode(node: CanvasNode): CanvasNode | null {
      if (!canMutate()) return null;
      pushSnapshot();
      const copy = structuredClone(node);
      canvas.nodes.push(copy);
      dirty = true;
      return copy;
    },

    updateNode(
      id: string,
      patch: Partial<CanvasNode>,
      recordHistory = true,
    ): boolean {
      if (!canMutate()) return false;
      const idx = canvas.nodes.findIndex((n) => n.id === id);
      if (idx === -1) return false;
      if (recordHistory) pushSnapshot();
      const next = { ...canvas.nodes[idx], ...patch } as CanvasNode;
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined) delete next[k];
      }
      canvas.nodes[idx] = next;
      dirty = true;
      return true;
    },

    replaceNode(
      id: string,
      nextNode: CanvasNode,
      recordHistory = true,
    ): boolean {
      if (!canMutate()) return false;
      const idx = canvas.nodes.findIndex((n) => n.id === id);
      if (idx === -1) return false;
      if (recordHistory) pushSnapshot();
      canvas.nodes[idx] = structuredClone(nextNode);
      dirty = true;
      return true;
    },

    moveNodes(
      positions: Array<{ id: string; x: number; y: number }>,
      recordHistory = true,
    ): boolean {
      if (!canMutate() || positions.length === 0) return false;
      const byId = new Map(positions.map((p) => [p.id, p]));
      const changed = canvas.nodes.some((node) => {
        const target = byId.get(node.id);
        return target && (node.x !== target.x || node.y !== target.y);
      });
      if (!changed) return false;
      if (recordHistory) pushSnapshot();
      for (const node of canvas.nodes) {
        const target = byId.get(node.id);
        if (target) {
          node.x = target.x;
          node.y = target.y;
        }
      }
      dirty = true;
      return true;
    },

    resizeNode(
      id: string,
      rect: { x: number; y: number; width: number; height: number },
      recordHistory = true,
    ): boolean {
      if (!canMutate()) return false;
      const node = canvas.nodes.find((n) => n.id === id);
      if (!node) return false;
      if (recordHistory) pushSnapshot();
      node.x = rect.x;
      node.y = rect.y;
      node.width = rect.width;
      node.height = rect.height;
      dirty = true;
      return true;
    },

    addEdge(edge: CanvasEdge): CanvasEdge | null {
      if (!canMutate() || edge.fromNode === edge.toNode) return null;
      const hasFrom = canvas.nodes.some((n) => n.id === edge.fromNode);
      const hasTo = canvas.nodes.some((n) => n.id === edge.toNode);
      if (!hasFrom || !hasTo) return null;
      pushSnapshot();
      const copy = structuredClone(edge);
      canvas.edges.push(copy);
      dirty = true;
      return copy;
    },

    updateEdge(
      id: string,
      patch: Partial<CanvasEdge>,
      recordHistory = true,
    ): boolean {
      if (!canMutate()) return false;
      const idx = canvas.edges.findIndex((e) => e.id === id);
      if (idx === -1) return false;
      if (recordHistory) pushSnapshot();
      const next = { ...canvas.edges[idx], ...patch } as CanvasEdge;
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined) delete next[k];
      }
      canvas.edges[idx] = next;
      dirty = true;
      return true;
    },

    deleteNodes(ids: string[]): boolean {
      if (!canMutate() || ids.length === 0) return false;
      const idSet = new Set(ids);
      if (!canvas.nodes.some((n) => idSet.has(n.id))) return false;
      pushSnapshot();
      canvas.nodes = canvas.nodes.filter((n) => !idSet.has(n.id));
      canvas.edges = canvas.edges.filter(
        (e) => !idSet.has(e.fromNode) && !idSet.has(e.toNode),
      );
      dirty = true;
      pruneSelection();
      return true;
    },

    deleteEdge(id: string): boolean {
      if (!canMutate()) return false;
      if (!canvas.edges.some((e) => e.id === id)) return false;
      pushSnapshot();
      canvas.edges = canvas.edges.filter((e) => e.id !== id);
      dirty = true;
      pruneSelection();
      return true;
    },

    deleteSelection(): boolean {
      if (!canMutate() || selection.kind === "none") return false;
      return selection.kind === "nodes"
        ? this.deleteNodes(selection.ids)
        : this.deleteEdge(selection.id);
    },

    canUndo: () => canMutate() && undoStack.length > 0,
    canRedo: () => canMutate() && redoStack.length > 0,

    undo(): boolean {
      if (!canMutate() || undoStack.length === 0) return false;
      const prev = undoStack.pop();
      if (!prev) return false;
      redoStack.push(structuredClone(canvas));
      canvas = prev;
      dirty = true;
      pruneSelection();
      return true;
    },

    redo(): boolean {
      if (!canMutate() || redoStack.length === 0) return false;
      const next = redoStack.pop();
      if (!next) return false;
      undoStack.push(structuredClone(canvas));
      canvas = next;
      dirty = true;
      pruneSelection();
      return true;
    },

    markSaved(savedCanvas?: CanvasDocument): void {
      if (corrupt) return;
      base = structuredClone(savedCanvas ?? canvas);
      dirty = false;
    },

    applyExternalText(
      text: string,
      samePath: boolean,
    ): { merged: boolean; error?: string } {
      const parsed = parseCanvas(text);
      if (!parsed.ok) {
        if (!samePath) {
          resetToDocument(emptyCanvas());
          corrupt = true;
          parseError = parsed.error;
          rawCorruptText = text;
        }
        return { merged: false, error: parsed.error };
      }

      const remote = structuredClone(parsed.canvas);
      if (!samePath || corrupt) {
        resetToDocument(remote);
        return { merged: false };
      }

      if (dirty) {
        canvas = structuredClone(mergeCanvas(base, canvas, remote));
        base = structuredClone(remote);
        pruneSelection();
        return { merged: true };
      }

      canvas = structuredClone(remote);
      base = structuredClone(remote);
      pruneSelection();
      return { merged: false };
    },
  };
}
