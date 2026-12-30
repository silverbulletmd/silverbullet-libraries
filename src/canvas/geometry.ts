import type { CanvasGroupNode, CanvasNode, CanvasSide } from "./model.ts";

function isCenterInsideGroup(
  node: CanvasNode,
  group: CanvasGroupNode,
): boolean {
  // An inner group cannot enclose a larger outer group whose center falls inside it.
  if (
    node.type === "group" &&
    group.width * group.height <= node.width * node.height
  ) {
    return false;
  }
  const cx = node.x + node.width / 2;
  const cy = node.y + node.height / 2;
  return (
    cx >= group.x &&
    cx <= group.x + group.width &&
    cy >= group.y &&
    cy <= group.y + group.height
  );
}

export function findEnclosingGroups(
  node: CanvasNode,
  groups: CanvasGroupNode[],
): CanvasGroupNode[] {
  return groups
    .filter((group) => group.id !== node.id && isCenterInsideGroup(node, group))
    .sort((a, b) => b.width * b.height - a.width * a.height);
}

export function nodesEnclosedByGroup(
  group: CanvasGroupNode,
  nodes: CanvasNode[],
): CanvasNode[] {
  return nodes.filter(
    (node) => node.id !== group.id && isCenterInsideGroup(node, group),
  );
}

export function anchorPoint(
  node: CanvasNode,
  side: CanvasSide,
): { x: number; y: number } {
  switch (side) {
    case "top":
      return { x: node.x + node.width / 2, y: node.y };
    case "right":
      return { x: node.x + node.width, y: node.y + node.height / 2 };
    case "bottom":
      return { x: node.x + node.width / 2, y: node.y + node.height };
    case "left":
      return { x: node.x, y: node.y + node.height / 2 };
  }
}

export function nearestSide(
  fromNode: CanvasNode,
  toNode: CanvasNode,
): { fromSide: CanvasSide; toSide: CanvasSide } {
  const dx = toNode.x + toNode.width / 2 - (fromNode.x + fromNode.width / 2);
  const dy = toNode.y + toNode.height / 2 - (fromNode.y + fromNode.height / 2);
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0
      ? { fromSide: "right", toSide: "left" }
      : { fromSide: "left", toSide: "right" };
  }
  return dy >= 0
    ? { fromSide: "bottom", toSide: "top" }
    : { fromSide: "top", toSide: "bottom" };
}

function sideNormal(side: CanvasSide): { x: number; y: number } {
  switch (side) {
    case "top":
      return { x: 0, y: -1 };
    case "right":
      return { x: 1, y: 0 };
    case "bottom":
      return { x: 0, y: 1 };
    case "left":
      return { x: -1, y: 0 };
  }
}

export function bezierEdgePath(
  from: { x: number; y: number },
  fromSide: CanvasSide,
  to: { x: number; y: number },
  toSide: CanvasSide,
): { d: string; labelX: number; labelY: number } {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const offset = Math.max(40, Math.min(200, dist * 0.4));
  const fn = sideNormal(fromSide);
  const tn = sideNormal(toSide);

  const c1x = from.x + fn.x * offset;
  const c1y = from.y + fn.y * offset;
  const c2x = to.x + tn.x * offset;
  const c2y = to.y + tn.y * offset;

  const d = `M ${from.x} ${from.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${to.x} ${to.y}`;
  const labelX = 0.125 * from.x + 0.375 * c1x + 0.375 * c2x + 0.125 * to.x;
  const labelY = 0.125 * from.y + 0.375 * c1y + 0.375 * c2y + 0.125 * to.y;
  return { d, labelX, labelY };
}

export function computeFitViewport(
  nodes: CanvasNode[],
  viewWidth: number,
  viewHeight: number,
  padding = 40,
): { x: number; y: number; scale: number } {
  if (nodes.length === 0) {
    return { x: 0, y: 0, scale: 1 };
  }

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const node of nodes) {
    if (node.x < minX) minX = node.x;
    if (node.y < minY) minY = node.y;
    if (node.x + node.width > maxX) maxX = node.x + node.width;
    if (node.y + node.height > maxY) maxY = node.y + node.height;
  }

  const contentW = Math.max(1, maxX - minX);
  const contentH = Math.max(1, maxY - minY);
  const availW = Math.max(1, viewWidth - padding * 2);
  const availH = Math.max(1, viewHeight - padding * 2);

  const scale = Math.min(1, availW / contentW, availH / contentH);
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const x = viewWidth / 2 - centerX * scale;
  const y = viewHeight / 2 - centerY * scale;

  return { x, y, scale };
}

const ALL_SIDES: readonly CanvasSide[] = ["top", "right", "bottom", "left"];

/**
 * Pure world-space hit test for edge connection targets.
 * Checks non-group nodes in reverse render order (topmost wins) before groups,
 * snapping to an anchor side when within `anchorRadius` world units.
 */
export function hitTestConnectTarget(
  worldPt: { x: number; y: number },
  nodes: readonly CanvasNode[],
  excludeNodeId?: string,
  anchorRadius = 18,
): { nodeId?: string; anchorSide?: CanvasSide } {
  const ordered: CanvasNode[] = [];
  for (let i = nodes.length - 1; i >= 0; i--) {
    const n = nodes[i];
    if (n.id !== excludeNodeId && n.type !== "group") ordered.push(n);
  }
  for (let i = nodes.length - 1; i >= 0; i--) {
    const n = nodes[i];
    if (n.id !== excludeNodeId && n.type === "group") ordered.push(n);
  }

  for (const node of ordered) {
    let bestSide: CanvasSide | undefined;
    let bestDist = anchorRadius;
    for (const side of ALL_SIDES) {
      const pt = anchorPoint(node, side);
      const dist = Math.hypot(worldPt.x - pt.x, worldPt.y - pt.y);
      if (dist <= bestDist) {
        bestDist = dist;
        bestSide = side;
      }
    }
    if (bestSide) {
      return { nodeId: node.id, anchorSide: bestSide };
    }
    if (
      worldPt.x >= node.x &&
      worldPt.x <= node.x + node.width &&
      worldPt.y >= node.y &&
      worldPt.y <= node.y + node.height
    ) {
      return { nodeId: node.id };
    }
  }
  return {};
}
