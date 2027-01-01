import {
  hitTestConnectTarget,
  nearestSide,
  nodesEnclosedByGroup,
} from "./geometry.ts";
import {
  type CanvasEdge,
  type CanvasNode,
  type CanvasSide,
  generateId,
} from "./model.ts";
import {
  computePinchTransform,
  createPointerTracker,
  type Point,
} from "./pointer.ts";
import type { EdgeDraft } from "./render.ts";
import type { CanvasSession } from "./session.ts";

export type ActiveGesture =
  | { kind: "none" }
  | {
      kind: "pan";
      pointerId: number;
      startX: number;
      startY: number;
      origVpX: number;
      origVpY: number;
    }
  | {
      kind: "drag-nodes";
      pointerId: number;
      startClientX: number;
      startClientY: number;
      snapshotTaken: boolean;
      entries: Array<{ id: string; origX: number; origY: number }>;
    }
  | {
      kind: "resize";
      pointerId: number;
      nodeId: string;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
      minW: number;
      minH: number;
      snapshotTaken: boolean;
    }
  | {
      kind: "connect";
      pointerId: number;
      draft: EdgeDraft;
    }
  | {
      kind: "pinch";
    };

export type InteractionsHost = {
  rootEl: HTMLElement;
  viewportEl: HTMLElement;
  session: CanvasSession;
  readOnly: boolean;
  clientToWorld(clientX: number, clientY: number): Point;
  onDirty(): void;
  renderAll(): void;
  renderChrome(): void;
  renderEdgesOnly(): void;
  syncNodeRects(): void;
  setGesture(g: ActiveGesture): void;
  getGesture(): ActiveGesture;
  setPenHoverNodeId(id: string | null): void;
  getPenHoverNodeId(): string | null;
  setEditingNode(id: string | null): void;
  setEditingEdge(id: string | null): void;
  closeColorMenu(): void;
  startEditSelection(): void;
  openSelectedNode(newWindow: boolean): void;
  addTextAtWorld(pt: Point): void;
  zoomAroundScreenPoint(factor: number, screenX: number, screenY: number): void;
  zoomBy(factor: number): void;
  fitToView(): void;
};

export function bindCanvasInteractions(host: InteractionsHost): () => void {
  const { rootEl, viewportEl, session, readOnly } = host;
  const pointerTracker = createPointerTracker();
  let lastTap: { time: number; key: string; x: number; y: number } | null =
    null;

  function canEdit(): boolean {
    return !readOnly && !session.isCorrupt();
  }

  function checkDoubleTap(key: string, x: number, y: number): boolean {
    const now = Date.now();
    if (
      lastTap &&
      lastTap.key === key &&
      now - lastTap.time < 350 &&
      Math.hypot(x - lastTap.x, y - lastTap.y) < 24
    ) {
      lastTap = null;
      return true;
    }
    lastTap = { time: now, key, x, y };
    return false;
  }

  function hitTestNodeAtClient(
    clientX: number,
    clientY: number,
    excludeNodeId?: string,
  ): { nodeId?: string; anchorSide?: CanvasSide } {
    const worldPt = host.clientToWorld(clientX, clientY);
    const scale = session.getViewport().scale || 1;
    return hitTestConnectTarget(
      worldPt,
      session.getCanvas().nodes,
      excludeNodeId,
      18 / scale,
    );
  }

  function startPan(e: PointerEvent): void {
    const vp = session.getViewport();
    host.setGesture({
      kind: "pan",
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origVpX: vp.x,
      origVpY: vp.y,
    });
  }

  function onPointerDown(e: PointerEvent): void {
    if (e.pointerType === "mouse" && e.button !== 0 && e.button !== 1) return;

    const target = e.target as HTMLElement | null;
    if (
      target?.closest(".sb-jc-textarea") ||
      target?.closest(".sb-jc-group-label-input") ||
      target?.closest(".sb-jc-edge-label-input") ||
      target?.closest(".sb-jc-node-body a")
    ) {
      return;
    }

    rootEl.focus({ preventScroll: true });
    host.closeColorMenu();
    pointerTracker.down(
      e.pointerId,
      e.pointerType,
      e.clientX,
      e.clientY,
      e.isPrimary,
    );

    if (pointerTracker.isPinching()) {
      pointerTracker.commitPinchStep();
      host.setGesture({ kind: "pinch" });
      try {
        viewportEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failures on synthetic events
      }
      host.renderAll();
      return;
    }

    // If a pen is actively dragging, ignore extra touch palms.
    if (e.pointerType === "touch" && pointerTracker.hasActivePen()) return;

    try {
      viewportEl.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture failures on synthetic events
    }

    if (e.pointerType === "mouse" && e.button === 1) {
      startPan(e);
      host.renderAll();
      return;
    }

    // 1. Anchor dot -> connect edge
    const anchorEl = target?.closest(
      "[data-anchor-side]",
    ) as HTMLElement | null;
    if (canEdit() && anchorEl?.dataset.nodeId && anchorEl.dataset.anchorSide) {
      const worldPt = host.clientToWorld(e.clientX, e.clientY);
      host.setGesture({
        kind: "connect",
        pointerId: e.pointerId,
        draft: {
          fromNodeId: anchorEl.dataset.nodeId,
          fromSide: anchorEl.dataset.anchorSide as CanvasSide,
          cursorX: worldPt.x,
          cursorY: worldPt.y,
        },
      });
      host.renderAll();
      return;
    }

    // 2. Resize handle
    const resizeEl = target?.closest(
      "[data-resize-handle]",
    ) as HTMLElement | null;
    if (canEdit() && resizeEl?.dataset.nodeId) {
      const node = session
        .getCanvas()
        .nodes.find((n) => n.id === resizeEl.dataset.nodeId);
      if (node) {
        session.setSelection({ kind: "nodes", ids: [node.id] });
        host.setGesture({
          kind: "resize",
          pointerId: e.pointerId,
          nodeId: node.id,
          startClientX: e.clientX,
          startClientY: e.clientY,
          origX: node.x,
          origY: node.y,
          origW: node.width,
          origH: node.height,
          minW: node.type === "group" ? 160 : 120,
          minH: node.type === "group" ? 100 : 60,
          snapshotTaken: false,
        });
        host.renderAll();
        return;
      }
    }

    // 3. Edge hit-stroke or label
    const edgeEl = target?.closest("[data-edge-id]") as HTMLElement | null;
    if (edgeEl?.dataset.edgeId) {
      const edgeId = edgeEl.dataset.edgeId;
      session.setSelection({ kind: "edge", id: edgeId });
      host.setEditingNode(null);
      if (canEdit() && checkDoubleTap(`edge:${edgeId}`, e.clientX, e.clientY)) {
        e.preventDefault();
        host.setEditingEdge(edgeId);
      }
      host.setGesture({ kind: "none" });
      host.renderAll();
      return;
    }

    // 4. Node body or group label
    const nodeEl = target?.closest("[data-node-id]") as HTMLElement | null;
    if (nodeEl?.dataset.nodeId) {
      const nodeId = nodeEl.dataset.nodeId;
      const node = session.getCanvas().nodes.find((n) => n.id === nodeId);
      if (node) {
        session.setSelection({ kind: "nodes", ids: [nodeId] });
        host.setEditingEdge(null);

        if (checkDoubleTap(`node:${nodeId}`, e.clientX, e.clientY)) {
          if (canEdit() && (node.type === "text" || node.type === "group")) {
            e.preventDefault();
            host.setEditingNode(nodeId);
            host.setGesture({ kind: "none" });
            host.renderAll();
            return;
          }
          if (node.type === "file" || node.type === "link") {
            e.preventDefault();
            host.setGesture({ kind: "none" });
            host.openSelectedNode(e.metaKey || e.ctrlKey);
            return;
          }
        }

        if (canEdit()) {
          const movingNodes: CanvasNode[] = [node];
          if (node.type === "group") {
            movingNodes.push(
              ...nodesEnclosedByGroup(node, session.getCanvas().nodes),
            );
          }
          host.setGesture({
            kind: "drag-nodes",
            pointerId: e.pointerId,
            startClientX: e.clientX,
            startClientY: e.clientY,
            snapshotTaken: false,
            entries: movingNodes.map((n) => ({
              id: n.id,
              origX: n.x,
              origY: n.y,
            })),
          });
        } else {
          startPan(e);
        }
        host.renderAll();
        return;
      }
    }

    // 5. Empty viewport -> double-click adds text card, otherwise deselect and pan
    if (canEdit() && checkDoubleTap("bg", e.clientX, e.clientY)) {
      e.preventDefault();
      host.setGesture({ kind: "none" });
      host.addTextAtWorld(host.clientToWorld(e.clientX, e.clientY));
      return;
    }
    session.setSelection({ kind: "none" });
    host.setEditingNode(null);
    host.setEditingEdge(null);
    startPan(e);
    host.renderAll();
  }

  function onPointerMove(e: PointerEvent): void {
    // Pen hover (no button pressed) reveals 4 side anchor dots without clicking.
    if (e.pointerType === "pen" && e.buttons === 0) {
      const hit = hitTestNodeAtClient(e.clientX, e.clientY);
      const nextHover = hit.nodeId ?? null;
      if (nextHover !== host.getPenHoverNodeId()) {
        host.setPenHoverNodeId(nextHover);
        host.renderAll();
      }
      return;
    }

    pointerTracker.move(e.pointerId, e.clientX, e.clientY);
    const gesture = host.getGesture();

    if (gesture.kind === "pinch") {
      const pair = pointerTracker.getPinchPair();
      if (!pair) return;
      const [p1, p2] = pair;
      const rect = viewportEl.getBoundingClientRect();
      const nextVp = computePinchTransform(
        session.getViewport(),
        { x: p1.prevX - rect.left, y: p1.prevY - rect.top },
        { x: p2.prevX - rect.left, y: p2.prevY - rect.top },
        { x: p1.x - rect.left, y: p1.y - rect.top },
        { x: p2.x - rect.left, y: p2.y - rect.top },
      );
      pointerTracker.commitPinchStep();
      session.setViewport(nextVp);
      host.renderChrome();
      return;
    }

    if (gesture.kind === "pan" && gesture.pointerId === e.pointerId) {
      const vp = session.getViewport();
      session.setViewport({
        x: gesture.origVpX + (e.clientX - gesture.startX),
        y: gesture.origVpY + (e.clientY - gesture.startY),
        scale: vp.scale,
      });
      host.renderChrome();
      return;
    }

    if (gesture.kind === "drag-nodes" && gesture.pointerId === e.pointerId) {
      const dxScreen = e.clientX - gesture.startClientX;
      const dyScreen = e.clientY - gesture.startClientY;
      if (!gesture.snapshotTaken && Math.hypot(dxScreen, dyScreen) < 3) return;
      if (!gesture.snapshotTaken) {
        session.pushSnapshot();
        gesture.snapshotTaken = true;
      }
      const scale = session.getViewport().scale;
      const dxWorld = dxScreen / scale;
      const dyWorld = dyScreen / scale;
      session.moveNodes(
        gesture.entries.map((entry) => ({
          id: entry.id,
          x: Math.round(entry.origX + dxWorld),
          y: Math.round(entry.origY + dyWorld),
        })),
        false,
      );
      host.syncNodeRects();
      return;
    }

    if (gesture.kind === "resize" && gesture.pointerId === e.pointerId) {
      const dxScreen = e.clientX - gesture.startClientX;
      const dyScreen = e.clientY - gesture.startClientY;
      if (!gesture.snapshotTaken && Math.hypot(dxScreen, dyScreen) < 3) return;
      if (!gesture.snapshotTaken) {
        session.pushSnapshot();
        gesture.snapshotTaken = true;
      }
      const scale = session.getViewport().scale;
      session.resizeNode(
        gesture.nodeId,
        {
          x: gesture.origX,
          y: gesture.origY,
          width: Math.max(
            gesture.minW,
            Math.round(gesture.origW + dxScreen / scale),
          ),
          height: Math.max(
            gesture.minH,
            Math.round(gesture.origH + dyScreen / scale),
          ),
        },
        false,
      );
      host.syncNodeRects();
      return;
    }

    if (gesture.kind === "connect" && gesture.pointerId === e.pointerId) {
      const worldPt = host.clientToWorld(e.clientX, e.clientY);
      const hit = hitTestNodeAtClient(
        e.clientX,
        e.clientY,
        gesture.draft.fromNodeId,
      );
      gesture.draft.cursorX = worldPt.x;
      gesture.draft.cursorY = worldPt.y;
      if (hit.nodeId && hit.nodeId !== gesture.draft.fromNodeId) {
        gesture.draft.targetNodeId = hit.nodeId;
        gesture.draft.targetSide = hit.anchorSide;
      } else {
        gesture.draft.targetNodeId = undefined;
        gesture.draft.targetSide = undefined;
      }
      host.renderEdgesOnly();
    }
  }

  function finishPointer(e: PointerEvent): void {
    pointerTracker.up(e.pointerId);
    try {
      if (viewportEl.hasPointerCapture(e.pointerId)) {
        viewportEl.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release failures
    }

    const gesture = host.getGesture();

    if (gesture.kind === "pinch") {
      if (!pointerTracker.isPinching()) {
        host.setGesture({ kind: "none" });
      }
      host.renderChrome();
      return;
    }

    if (
      (gesture.kind === "drag-nodes" || gesture.kind === "resize") &&
      gesture.pointerId === e.pointerId
    ) {
      const didMutate = gesture.snapshotTaken;
      host.setGesture({ kind: "none" });
      if (didMutate) host.onDirty();
      host.renderAll();
      return;
    }

    if (gesture.kind === "connect" && gesture.pointerId === e.pointerId) {
      const draft = gesture.draft;
      host.setGesture({ kind: "none" });
      const hit = hitTestNodeAtClient(e.clientX, e.clientY, draft.fromNodeId);
      const targetNodeId = hit.nodeId ?? draft.targetNodeId;
      if (targetNodeId && targetNodeId !== draft.fromNodeId) {
        const nodes = session.getCanvas().nodes;
        const fromNode = nodes.find((n) => n.id === draft.fromNodeId);
        const toNode = nodes.find((n) => n.id === targetNodeId);
        if (fromNode && toNode) {
          const toSide =
            hit.anchorSide ??
            draft.targetSide ??
            nearestSide(fromNode, toNode).toSide;
          const newEdge: CanvasEdge = {
            id: generateId(),
            fromNode: draft.fromNodeId,
            fromSide: draft.fromSide,
            toNode: targetNodeId,
            toSide,
            toEnd: "arrow",
          };
          if (session.addEdge(newEdge)) {
            session.setSelection({ kind: "edge", id: newEdge.id });
            host.onDirty();
          }
        }
      }
      host.renderAll();
      return;
    }

    if (gesture.kind === "pan" && gesture.pointerId === e.pointerId) {
      host.setGesture({ kind: "none" });
      host.renderChrome();
    }
  }

  function onPointerLeave(e: PointerEvent): void {
    if (e.pointerType === "pen" && host.getPenHoverNodeId() !== null) {
      host.setPenHoverNodeId(null);
      host.renderAll();
    }
  }

  function onWheel(e: WheelEvent): void {
    const target = e.target as HTMLElement | null;
    if (target?.closest(".sb-jc-textarea")) return;
    e.preventDefault();
    const rect = viewportEl.getBoundingClientRect();
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;

    if (e.ctrlKey || e.metaKey) {
      host.zoomAroundScreenPoint(Math.exp(-e.deltaY * 0.01), screenX, screenY);
    } else if (e.deltaMode !== 0) {
      host.zoomAroundScreenPoint(
        e.deltaY < 0 ? 1.12 : 1 / 1.12,
        screenX,
        screenY,
      );
    } else {
      const vp = session.getViewport();
      session.setViewport({
        x: vp.x - e.deltaX,
        y: vp.y - e.deltaY,
        scale: vp.scale,
      });
      host.renderChrome();
    }
  }

  function onKeyDown(e: KeyboardEvent): void {
    const active = document.activeElement;
    if (
      active &&
      (active.tagName === "TEXTAREA" || active.tagName === "INPUT")
    ) {
      return;
    }

    const mod = e.metaKey || e.ctrlKey;
    const key = e.key.toLowerCase();

    if (mod && key === "z") {
      e.preventDefault();
      if (e.shiftKey ? session.redo() : session.undo()) {
        host.onDirty();
        host.renderAll();
      }
      return;
    }
    if (mod && key === "y") {
      e.preventDefault();
      if (session.redo()) {
        host.onDirty();
        host.renderAll();
      }
      return;
    }
    if (mod && e.key === "0") {
      e.preventDefault();
      host.fitToView();
      return;
    }
    if (mod && (e.key === "=" || e.key === "+")) {
      e.preventDefault();
      host.zoomBy(1.2);
      return;
    }
    if (mod && e.key === "-") {
      e.preventDefault();
      host.zoomBy(1 / 1.2);
      return;
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      if (session.deleteSelection()) {
        e.preventDefault();
        host.onDirty();
        host.renderAll();
      }
      return;
    }
    if (e.key === "Enter") {
      if (session.getSelection().kind !== "none") {
        e.preventDefault();
        host.startEditSelection();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      host.setEditingNode(null);
      host.setEditingEdge(null);
      session.setSelection({ kind: "none" });
      host.renderAll();
    }
  }

  function onWindowPointerEnd(e: PointerEvent): void {
    pointerTracker.up(e.pointerId);
  }

  function onWindowBlur(): void {
    pointerTracker.clear();
    if (host.getGesture().kind !== "none") {
      host.setGesture({ kind: "none" });
      host.renderChrome();
    }
  }

  viewportEl.addEventListener("pointerdown", onPointerDown);
  viewportEl.addEventListener("pointermove", onPointerMove);
  viewportEl.addEventListener("pointerup", finishPointer);
  viewportEl.addEventListener("pointercancel", finishPointer);
  viewportEl.addEventListener("lostpointercapture", finishPointer);
  viewportEl.addEventListener("pointerleave", onPointerLeave);
  viewportEl.addEventListener("wheel", onWheel, { passive: false });
  rootEl.addEventListener("keydown", onKeyDown);
  window.addEventListener("pointerup", onWindowPointerEnd);
  window.addEventListener("pointercancel", onWindowPointerEnd);
  window.addEventListener("blur", onWindowBlur);

  return () => {
    pointerTracker.clear();
    viewportEl.removeEventListener("pointerdown", onPointerDown);
    viewportEl.removeEventListener("pointermove", onPointerMove);
    viewportEl.removeEventListener("pointerup", finishPointer);
    viewportEl.removeEventListener("pointercancel", finishPointer);
    viewportEl.removeEventListener("lostpointercapture", finishPointer);
    viewportEl.removeEventListener("pointerleave", onPointerLeave);
    viewportEl.removeEventListener("wheel", onWheel);
    rootEl.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("pointerup", onWindowPointerEnd);
    window.removeEventListener("pointercancel", onWindowPointerEnd);
    window.removeEventListener("blur", onWindowBlur);
  };
}
