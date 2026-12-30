export type CanvasSide = "top" | "right" | "bottom" | "left";

export type CanvasEnd = "none" | "arrow";

export type CanvasColor = string;

export type CanvasNodeBase = {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: CanvasColor;
  [key: string]: unknown;
};

export type CanvasTextNode = CanvasNodeBase & {
  type: "text";
  text: string;
};

export type CanvasFileNode = CanvasNodeBase & {
  type: "file";
  file: string;
  subpath?: string;
};

export type CanvasLinkNode = CanvasNodeBase & {
  type: "link";
  url: string;
};

export type CanvasGroupNode = CanvasNodeBase & {
  type: "group";
  label?: string;
  background?: string;
  backgroundStyle?: "cover" | "ratio" | "repeat";
};

export type CanvasNode =
  | CanvasTextNode
  | CanvasFileNode
  | CanvasLinkNode
  | CanvasGroupNode;

export type CanvasEdge = {
  id: string;
  fromNode: string;
  fromSide?: CanvasSide;
  fromEnd?: CanvasEnd;
  toNode: string;
  toSide?: CanvasSide;
  toEnd?: CanvasEnd;
  color?: CanvasColor;
  label?: string;
  [key: string]: unknown;
};

export type CanvasDocument = {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  [key: string]: unknown;
};

export type ParseResult =
  | { ok: true; canvas: CanvasDocument }
  | { ok: false; error: string };

export function generateId(): string {
  const bytes = new Uint8Array(8);
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let id = "";
  for (const b of bytes) {
    id += b.toString(16).padStart(2, "0");
  }
  return id;
}

export function emptyCanvas(): CanvasDocument {
  return { nodes: [], edges: [] };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseCanvas(raw: string): ParseResult {
  if (raw.trim() === "") {
    return { ok: true, canvas: emptyCanvas() };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : String(e),
    };
  }
  if (!isPlainObject(parsed)) {
    return { ok: false, error: "Canvas JSON must be an object" };
  }
  if (parsed.nodes !== undefined && !Array.isArray(parsed.nodes)) {
    return { ok: false, error: "Canvas 'nodes' must be an array" };
  }
  if (parsed.edges !== undefined && !Array.isArray(parsed.edges)) {
    return { ok: false, error: "Canvas 'edges' must be an array" };
  }

  const canvas: CanvasDocument = {
    ...parsed,
    nodes: (parsed.nodes as CanvasNode[] | undefined) ?? [],
    edges: (parsed.edges as CanvasEdge[] | undefined) ?? [],
  };
  return { ok: true, canvas };
}

function roundInt(value: number): number {
  const rounded = Math.round(value);
  return rounded === 0 ? 0 : rounded;
}

export function serializeCanvas(canvas: CanvasDocument): string {
  const normalized: CanvasDocument = {
    ...canvas,
    nodes: canvas.nodes.map((node) => ({
      ...node,
      x: roundInt(node.x),
      y: roundInt(node.y),
      width: roundInt(node.width),
      height: roundInt(node.height),
    })),
    edges: canvas.edges.map((edge) => ({ ...edge })),
  };
  return `${JSON.stringify(normalized, null, 2)}\n`;
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) {
    return true;
  }
  if (typeof a !== typeof b || a === null || b === null) {
    return false;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
      return false;
    }
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) {
        return false;
      }
    }
    return true;
  }
  if (typeof a === "object" && typeof b === "object") {
    const aObj = a as Record<string, unknown>;
    const bObj = b as Record<string, unknown>;
    const aKeys = Object.keys(aObj);
    const bKeys = Object.keys(bObj);
    if (aKeys.length !== bKeys.length) {
      return false;
    }
    for (const k of aKeys) {
      if (!Object.hasOwn(bObj, k) || !deepEqual(aObj[k], bObj[k])) {
        return false;
      }
    }
    return true;
  }
  return false;
}

function mergeRecord(
  base: Record<string, unknown>,
  local: Record<string, unknown>,
  remote: Record<string, unknown>,
  skipKeys?: Set<string>,
): Record<string, unknown> {
  const keys = new Set<string>([
    ...Object.keys(base),
    ...Object.keys(local),
    ...Object.keys(remote),
  ]);
  const merged: Record<string, unknown> = {};
  for (const k of keys) {
    if (skipKeys?.has(k)) {
      continue;
    }
    const inBase = Object.hasOwn(base, k);
    const inLocal = Object.hasOwn(local, k);
    const inRemote = Object.hasOwn(remote, k);

    const localChanged =
      inLocal !== inBase || (inLocal && !deepEqual(local[k], base[k]));
    const remoteChanged =
      inRemote !== inBase || (inRemote && !deepEqual(remote[k], base[k]));

    if (localChanged) {
      if (inLocal) {
        merged[k] = structuredClone(local[k]);
      }
    } else if (remoteChanged) {
      if (inRemote) {
        merged[k] = structuredClone(remote[k]);
      }
    } else if (inBase) {
      merged[k] = structuredClone(base[k]);
    }
  }
  return merged;
}

function mergeById<T extends { id: string }>(
  baseItems: T[],
  localItems: T[],
  remoteItems: T[],
): T[] {
  const baseMap = new Map<string, T>();
  for (const item of baseItems) {
    baseMap.set(item.id, item);
  }
  const localMap = new Map<string, T>();
  for (const item of localItems) {
    localMap.set(item.id, item);
  }
  const remoteMap = new Map<string, T>();
  for (const item of remoteItems) {
    remoteMap.set(item.id, item);
  }

  // Deterministic order: local items first, then remaining remote items.
  const orderedIds: string[] = [];
  const seen = new Set<string>();
  for (const item of localItems) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      orderedIds.push(item.id);
    }
  }
  for (const item of remoteItems) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      orderedIds.push(item.id);
    }
  }

  const result: T[] = [];
  for (const id of orderedIds) {
    const b = baseMap.get(id);
    const l = localMap.get(id);
    const r = remoteMap.get(id);

    if (b !== undefined) {
      if (l !== undefined && r !== undefined) {
        result.push(
          mergeRecord(
            b as Record<string, unknown>,
            l as Record<string, unknown>,
            r as Record<string, unknown>,
          ) as T,
        );
      } else if (l !== undefined) {
        // Remote deleted: keep only if local modified it.
        if (!deepEqual(l, b)) {
          result.push(structuredClone(l));
        }
      } else if (r !== undefined) {
        // Local deleted: keep only if remote modified it.
        if (!deepEqual(r, b)) {
          result.push(structuredClone(r));
        }
      }
    } else if (l !== undefined && r !== undefined) {
      result.push(
        mergeRecord(
          {},
          l as Record<string, unknown>,
          r as Record<string, unknown>,
        ) as T,
      );
    } else if (l !== undefined) {
      result.push(structuredClone(l));
    } else if (r !== undefined) {
      result.push(structuredClone(r));
    }
  }

  return result;
}

const RESERVED_TOP_KEYS = new Set(["nodes", "edges"]);

export function mergeCanvas(
  base: CanvasDocument,
  local: CanvasDocument,
  remote: CanvasDocument,
): CanvasDocument {
  const topFields = mergeRecord(base, local, remote, RESERVED_TOP_KEYS);
  const nodes = mergeById(base.nodes, local.nodes, remote.nodes);
  const nodeIds = new Set(nodes.map((n) => n.id));
  const edges = mergeById(base.edges, local.edges, remote.edges).filter(
    (edge) => nodeIds.has(edge.fromNode) && nodeIds.has(edge.toNode),
  );

  return {
    ...topFields,
    nodes,
    edges,
  };
}
