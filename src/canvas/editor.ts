import {
  type CanvasActionItem,
  renderPopover,
  renderToolbar,
} from "./chrome.ts";
import { computeFitViewport } from "./geometry.ts";
import { type ActiveGesture, bindCanvasInteractions } from "./interactions.ts";
import {
  type CanvasDocument,
  type CanvasEdge,
  type CanvasGroupNode,
  type CanvasNode,
  generateId,
} from "./model.ts";
import { clamp, MAX_SCALE, MIN_SCALE, type Point } from "./pointer.ts";
import {
  type EdgeRenderMetrics,
  renderEdges,
  renderNodes,
  type SelectionState,
  stripMdExtension,
} from "./render.ts";
import { createCanvasSession } from "./session.ts";
import { ensureCanvasStyles } from "./styles.ts";

export {
  generateId,
  mergeCanvas,
  parseCanvas,
  serializeCanvas,
} from "./model.ts";
export {
  computePinchTransform,
  createPointerTracker,
  type Point,
  type PointerTracker,
  type TrackedPointer,
  type ViewportState,
} from "./pointer.ts";
export {
  type CanvasSession,
  type CanvasSessionOptions,
  createCanvasSession,
} from "./session.ts";
export type { CanvasActionItem };

export type CanvasActionTarget =
  | { kind: "node"; node: CanvasNode }
  | { kind: "edge"; edge: CanvasEdge };

export type CanvasEditorCallbacks = {
  onDirty?: () => void;
  pickFile?: () => Promise<string | null>;
  readPagePreview?: (file: string) => Promise<string | null>;
  renderMarkdown?: (md: string) => Promise<string>;
  navigate?: (target: string, newWindow: boolean) => void;
  openUrl?: (url: string) => void;
  openCanvas?: () => void;
  getIconSvg?: (name: string) => string | null;
  getActions?: (target: CanvasActionTarget) => CanvasActionItem[];
};

export type CanvasEditorOptions = {
  container: HTMLElement;
  initialText: string;
  path?: string;
  readOnly?: boolean;
  initialFocusNodeId?: string;
  callbacks?: CanvasEditorCallbacks;
};

export type CanvasEditorHandle = {
  getText(): string;
  getCanvas(): CanvasDocument;
  isDirty(): boolean;
  markSaved(savedCanvas?: CanvasDocument): void;
  applyExternalText(
    text: string,
    samePath: boolean,
    focusNodeId?: string,
  ): { merged: boolean; error?: string };
  addNode(node: CanvasNode): CanvasNode | null;
  updateNode(id: string, patch: Partial<CanvasNode>): boolean;
  replaceNode(id: string, nextNode: CanvasNode): boolean;
  deleteSelection(): boolean;
  startEdit(): void;
  openSelected(newWindow?: boolean): void;
  centerOnNode(nodeId: string): void;
  fitToView(): void;
  focus(): void;
  destroy(): void;
};

export function mountCanvasEditor(
  options: CanvasEditorOptions,
): CanvasEditorHandle {
  const { container, initialText, readOnly = false, callbacks = {} } = options;
  ensureCanvasStyles(container);

  const session = createCanvasSession(initialText, { readOnly });

  let destroyed = false;
  let penHoverNodeId: string | null = null;
  let editingNodeId: string | null = null;
  let editingEdgeId: string | null = null;
  let colorMenuOpen = false;
  let lastPopoverSelectionKey = "";
  let gesture: ActiveGesture = { kind: "none" };
  let edgeMetrics = new Map<string, EdgeRenderMetrics>();

  const markdownCache = new Map<string, string>();
  const markdownPending = new Set<string>();
  const previewCache = new Map<string, string>();
  const previewPending = new Set<string>();

  // Build DOM scaffold
  container.replaceChildren();
  const rootEl = document.createElement("div");
  rootEl.className = "sb-jc-root";
  rootEl.tabIndex = 0;

  const viewportEl = document.createElement("div");
  viewportEl.className = "sb-jc-viewport";

  const worldEl = document.createElement("div");
  worldEl.className = "sb-jc-world";

  const nodesEl = document.createElement("div");
  nodesEl.className = "sb-jc-nodes";

  const edgesSvgEl = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "svg",
  );
  edgesSvgEl.setAttribute("class", "sb-jc-edges-svg");

  const edgeLabelsEl = document.createElement("div");
  edgeLabelsEl.className = "sb-jc-edge-labels";

  worldEl.appendChild(nodesEl);
  worldEl.appendChild(edgesSvgEl);
  worldEl.appendChild(edgeLabelsEl);
  viewportEl.appendChild(worldEl);

  const toolbarEl = document.createElement("div");
  toolbarEl.className = "sb-jc-toolbar";

  const zoomEl = document.createElement("div");
  zoomEl.className = "sb-jc-zoom-controls";

  const popoverEl = document.createElement("div");
  popoverEl.className = "sb-jc-popover is-hidden";

  const errorBannerEl = document.createElement("div");
  errorBannerEl.className = "sb-jc-error-banner is-hidden";

  rootEl.appendChild(viewportEl);
  rootEl.appendChild(toolbarEl);
  rootEl.appendChild(zoomEl);
  rootEl.appendChild(popoverEl);
  rootEl.appendChild(errorBannerEl);
  container.appendChild(rootEl);

  function getViewSize(): { width: number; height: number } {
    const rect = viewportEl.getBoundingClientRect();
    return { width: rect.width || 800, height: rect.height || 600 };
  }

  function clientToWorld(clientX: number, clientY: number): Point {
    const rect = viewportEl.getBoundingClientRect();
    const vp = session.getViewport();
    return {
      x: (clientX - rect.left - vp.x) / vp.scale,
      y: (clientY - rect.top - vp.y) / vp.scale,
    };
  }

  function notifyDirty(): void {
    callbacks.onDirty?.();
  }

  function applyViewportTransform(): void {
    const vp = session.getViewport();
    worldEl.style.transform = `translate(${vp.x}px, ${vp.y}px) scale(${vp.scale})`;
    const gridSize = Math.max(8, 24 * vp.scale);
    viewportEl.style.setProperty("--jc-grid-size", `${gridSize}px`);
    viewportEl.style.setProperty("--jc-grid-x", `${vp.x % gridSize}px`);
    viewportEl.style.setProperty("--jc-grid-y", `${vp.y % gridSize}px`);
    viewportEl.classList.toggle("is-panning", gesture.kind === "pan");
  }

  function scheduleAsyncContentLoads(): void {
    const canvas = session.getCanvas();
    if (callbacks.renderMarkdown) {
      const enqueueMarkdown = (text: string) => {
        if (!markdownCache.has(text) && !markdownPending.has(text)) {
          markdownPending.add(text);
          Promise.resolve(callbacks.renderMarkdown!(text))
            .then((html) => {
              markdownPending.delete(text);
              if (destroyed) return;
              markdownCache.set(text, html);
              if (editingNodeId === null && editingEdgeId === null) renderAll();
            })
            .catch(() => markdownPending.delete(text));
        }
      };
      for (const node of canvas.nodes) {
        if (node.type === "text") {
          enqueueMarkdown(node.text);
        } else if (node.type === "file" && node.file.endsWith(".md")) {
          const preview = previewCache.get(node.file);
          if (preview) enqueueMarkdown(preview);
        }
      }
    }
    if (callbacks.readPagePreview) {
      for (const node of canvas.nodes) {
        if (
          node.type === "file" &&
          !previewCache.has(node.file) &&
          !previewPending.has(node.file)
        ) {
          const file = node.file;
          previewPending.add(file);
          Promise.resolve(callbacks.readPagePreview(file))
            .then((preview) => {
              previewPending.delete(file);
              if (destroyed) return;
              previewCache.set(file, preview ?? "");
              if (editingNodeId === null && editingEdgeId === null) renderAll();
            })
            .catch(() => previewPending.delete(file));
        }
      }
    }
  }

  function resolveActionsForSelection(
    canvas: CanvasDocument,
    popoverSelection: SelectionState,
  ): CanvasActionItem[] {
    if (readOnly || session.isCorrupt() || !callbacks.getActions) {
      return [];
    }
    let target: CanvasActionTarget | null = null;
    if (
      popoverSelection.kind === "nodes" &&
      popoverSelection.ids.length === 1
    ) {
      const node = canvas.nodes.find((n) => n.id === popoverSelection.ids[0]);
      if (node) target = { kind: "node", node: structuredClone(node) };
    } else if (popoverSelection.kind === "edge") {
      const edge = canvas.edges.find((e) => e.id === popoverSelection.id);
      if (edge) target = { kind: "edge", edge: structuredClone(edge) };
    }
    if (!target) return [];
    const items = callbacks.getActions(target);
    return Array.isArray(items) ? items : [];
  }

  function renderChrome(): void {
    if (destroyed) return;
    applyViewportTransform();

    const canvas = session.getCanvas();
    const selection = session.getSelection();
    const vp = session.getViewport();
    const { width, height } = getViewSize();

    renderToolbar({
      toolbarEl,
      zoomEl,
      readOnly,
      corrupt: session.isCorrupt(),
      hasOpenCanvas: Boolean(callbacks.openCanvas),
      getIconSvg: callbacks.getIconSvg,
      onAddText: () => addNodeAtCenter("text"),
      onAddFile: () => void addFileNodeAtCenter(),
      onAddGroup: () => addNodeAtCenter("group"),
      onFit: () => fitToView(),
      onZoomIn: () => zoomBy(1.2),
      onZoomOut: () => zoomBy(1 / 1.2),
      onOpenCanvas: callbacks.openCanvas,
    });

    const popoverSelection: SelectionState =
      editingNodeId !== null || editingEdgeId !== null
        ? { kind: "none" }
        : selection;
    const selectionKey =
      popoverSelection.kind === "nodes"
        ? `nodes:${popoverSelection.ids.join(",")}`
        : popoverSelection.kind === "edge"
          ? `edge:${popoverSelection.id}`
          : "none";
    if (selectionKey !== lastPopoverSelectionKey) {
      lastPopoverSelectionKey = selectionKey;
      colorMenuOpen = false;
    }

    renderPopover({
      popoverEl,
      canvas,
      selection: popoverSelection,
      viewport: vp,
      viewWidth: width,
      viewHeight: height,
      readOnly,
      corrupt: session.isCorrupt(),
      colorMenuOpen,
      edgeMetrics,
      actions: resolveActionsForSelection(canvas, popoverSelection),
      onToggleColorMenu() {
        colorMenuOpen = !colorMenuOpen;
        renderChrome();
      },
      onSetColor(color) {
        colorMenuOpen = false;
        const sel = session.getSelection();
        if (sel.kind === "nodes" && sel.ids.length > 0) {
          let changed = false;
          for (const id of sel.ids) {
            if (session.updateNode(id, { color })) changed = true;
          }
          if (changed) notifyDirty();
        } else if (sel.kind === "edge") {
          if (session.updateEdge(sel.id, { color })) notifyDirty();
        }
        renderAll();
      },
    });
  }

  function renderEdgesOnly(): void {
    edgeMetrics = renderEdges({
      svgEl: edgesSvgEl,
      labelsEl: edgeLabelsEl,
      canvas: session.getCanvas(),
      selection: session.getSelection(),
      edgeDraft: gesture.kind === "connect" ? gesture.draft : null,
      editingEdgeId,
      readOnly: readOnly || session.isCorrupt(),
      onCommitEdgeLabel(edgeId, label) {
        editingEdgeId = null;
        const existing = session.getCanvas().edges.find((e) => e.id === edgeId);
        if (existing && (existing.label ?? "") !== label) {
          session.updateEdge(edgeId, { label: label || undefined });
          notifyDirty();
        }
        renderAll();
      },
      onCancelEdgeLabel() {
        editingEdgeId = null;
        renderAll();
      },
    });
  }

  function syncNodeRects(): void {
    if (destroyed) return;
    const byId = new Map(session.getCanvas().nodes.map((n) => [n.id, n]));
    for (const child of nodesEl.children) {
      const el = child as HTMLElement;
      const id = el.dataset.nodeId;
      if (!id) continue;
      const node = byId.get(id);
      if (!node) continue;
      el.style.left = `${node.x}px`;
      el.style.top = `${node.y}px`;
      el.style.width = `${node.width}px`;
      el.style.height = `${node.height}px`;
    }
    renderEdgesOnly();
    renderChrome();
  }

  function renderAll(): void {
    if (destroyed) return;
    applyViewportTransform();

    if (session.isCorrupt()) {
      errorBannerEl.classList.remove("is-hidden");
      errorBannerEl.textContent = `Invalid canvas JSON: ${session.getParseError() ?? "Parse error"}. Editing is disabled so the file will not be overwritten.`;
    } else {
      errorBannerEl.classList.add("is-hidden");
      errorBannerEl.textContent = "";
    }

    rootEl.classList.toggle("is-connecting", gesture.kind === "connect");
    viewportEl.classList.toggle("is-connecting", gesture.kind === "connect");

    renderNodes({
      nodesEl,
      canvas: session.getCanvas(),
      selection: session.getSelection(),
      penHoverNodeId,
      editingNodeId,
      readOnly: readOnly || session.isCorrupt(),
      markdownCache,
      previewCache,
      onCommitText(nodeId, text) {
        editingNodeId = null;
        const existing = session.getCanvas().nodes.find((n) => n.id === nodeId);
        if (existing && existing.type === "text" && existing.text !== text) {
          session.updateNode(nodeId, { text });
          notifyDirty();
        }
        renderAll();
      },
      onCommitGroupLabel(nodeId, label) {
        editingNodeId = null;
        const existing = session.getCanvas().nodes.find((n) => n.id === nodeId);
        if (
          existing &&
          existing.type === "group" &&
          (existing.label ?? "") !== label
        ) {
          session.updateNode(nodeId, { label: label || undefined });
          notifyDirty();
        }
        renderAll();
      },
      onCancelEdit() {
        editingNodeId = null;
        renderAll();
      },
      onNavigate: callbacks.navigate,
      onOpenUrl: callbacks.openUrl,
    });

    renderEdgesOnly();
    renderChrome();
    scheduleAsyncContentLoads();
  }

  function centerWorldPoint(): Point {
    const { width, height } = getViewSize();
    const vp = session.getViewport();
    return {
      x: (width / 2 - vp.x) / vp.scale,
      y: (height / 2 - vp.y) / vp.scale,
    };
  }

  function addNodeAt(kind: "text" | "group", point: Point): void {
    if (readOnly || session.isCorrupt()) return;
    const id = generateId();
    const node: CanvasNode =
      kind === "text"
        ? {
            id,
            type: "text",
            x: Math.round(point.x - 130),
            y: Math.round(point.y - 70),
            width: 260,
            height: 140,
            text: "",
          }
        : ({
            id,
            type: "group",
            x: Math.round(point.x - 200),
            y: Math.round(point.y - 140),
            width: 400,
            height: 280,
            label: "Group",
          } satisfies CanvasGroupNode);
    if (session.addNode(node)) {
      session.setSelection({ kind: "nodes", ids: [id] });
      if (kind === "text") editingNodeId = id;
      notifyDirty();
      renderAll();
    }
  }

  function addNodeAtCenter(kind: "text" | "group"): void {
    addNodeAt(kind, centerWorldPoint());
  }

  async function addFileNodeAtCenter(): Promise<void> {
    if (readOnly || session.isCorrupt()) return;
    const picked = callbacks.pickFile
      ? await callbacks.pickFile()
      : typeof window !== "undefined"
        ? window.prompt("Page or file path (e.g. Notes/Project.md):")
        : null;
    if (destroyed || !picked || !picked.trim()) return;
    const file = picked.trim().includes(".")
      ? picked.trim()
      : `${picked.trim()}.md`;
    const center = centerWorldPoint();
    const id = generateId();
    if (
      session.addNode({
        id,
        type: "file",
        x: Math.round(center.x - 140),
        y: Math.round(center.y - 90),
        width: 280,
        height: 180,
        file,
      })
    ) {
      session.setSelection({ kind: "nodes", ids: [id] });
      notifyDirty();
      renderAll();
    }
  }

  function startEditSelection(): void {
    if (readOnly || session.isCorrupt()) return;
    const sel = session.getSelection();
    if (sel.kind === "nodes" && sel.ids.length === 1) {
      const node = session.getCanvas().nodes.find((n) => n.id === sel.ids[0]);
      if (node && (node.type === "text" || node.type === "group")) {
        editingEdgeId = null;
        editingNodeId = node.id;
        renderAll();
      }
    } else if (sel.kind === "edge") {
      editingNodeId = null;
      editingEdgeId = sel.id;
      renderAll();
    }
  }

  function openSelectedNode(newWindow: boolean): void {
    const sel = session.getSelection();
    if (sel.kind !== "nodes" || sel.ids.length !== 1) return;
    const node = session.getCanvas().nodes.find((n) => n.id === sel.ids[0]);
    if (!node) return;
    if (node.type === "file" && callbacks.navigate) {
      const target = node.subpath
        ? `${stripMdExtension(node.file)}${node.subpath}`
        : stripMdExtension(node.file);
      callbacks.navigate(target, newWindow);
    } else if (node.type === "link") {
      if (callbacks.openUrl) {
        callbacks.openUrl(node.url);
      } else if (typeof window !== "undefined") {
        window.open(node.url, "_blank", "noopener,noreferrer");
      }
    }
  }

  function zoomAroundScreenPoint(
    factor: number,
    screenX: number,
    screenY: number,
  ): void {
    const vp = session.getViewport();
    const nextScale = clamp(vp.scale * factor, MIN_SCALE, MAX_SCALE);
    const worldX = (screenX - vp.x) / vp.scale;
    const worldY = (screenY - vp.y) / vp.scale;
    session.setViewport({
      x: screenX - worldX * nextScale,
      y: screenY - worldY * nextScale,
      scale: nextScale,
    });
    renderChrome();
  }

  function zoomBy(factor: number): void {
    const { width, height } = getViewSize();
    zoomAroundScreenPoint(factor, width / 2, height / 2);
  }

  function fitToView(): void {
    const { width, height } = getViewSize();
    session.setViewport(
      computeFitViewport(session.getCanvas().nodes, width, height),
    );
    renderAll();
  }

  function centerOnNode(nodeId: string): void {
    const node = session.getCanvas().nodes.find((n) => n.id === nodeId);
    if (!node) return;
    const { width, height } = getViewSize();
    const scale = session.getViewport().scale;
    session.setViewport({
      x: width / 2 - (node.x + node.width / 2) * scale,
      y: height / 2 - (node.y + node.height / 2) * scale,
      scale,
    });
    session.setSelection({ kind: "nodes", ids: [nodeId] });
    renderAll();
  }

  const unbindInteractions = bindCanvasInteractions({
    rootEl,
    viewportEl,
    session,
    readOnly,
    clientToWorld,
    onDirty: notifyDirty,
    renderAll,
    renderChrome,
    renderEdgesOnly,
    syncNodeRects,
    setGesture: (g) => {
      gesture = g;
    },
    getGesture: () => gesture,
    setPenHoverNodeId: (id) => {
      penHoverNodeId = id;
    },
    getPenHoverNodeId: () => penHoverNodeId,
    setEditingNode: (id) => {
      editingNodeId = id;
    },
    setEditingEdge: (id) => {
      editingEdgeId = id;
    },
    closeColorMenu: () => {
      colorMenuOpen = false;
    },
    startEditSelection,
    openSelectedNode,
    addTextAtWorld: (pt) => addNodeAt("text", pt),
    zoomAroundScreenPoint,
    zoomBy,
    fitToView,
  });

  let pendingInitialFit = false;
  let pendingFocusNodeId: string | null = null;

  function applyInitialViewport(focusNodeId?: string): void {
    const rect = viewportEl.getBoundingClientRect();
    const hasSize = rect.width > 0 && rect.height > 0;
    if (focusNodeId) {
      if (hasSize) {
        pendingFocusNodeId = null;
        pendingInitialFit = false;
        centerOnNode(focusNodeId);
      } else {
        pendingFocusNodeId = focusNodeId;
        pendingInitialFit = false;
        renderAll();
      }
      return;
    }
    if (session.getCanvas().nodes.length > 0) {
      if (hasSize) {
        pendingInitialFit = false;
        fitToView();
      } else {
        pendingInitialFit = true;
        renderAll();
      }
      return;
    }
    pendingInitialFit = false;
    pendingFocusNodeId = null;
    renderAll();
  }

  const resizeObserver =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => {
          const rect = viewportEl.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            if (pendingFocusNodeId) {
              const id = pendingFocusNodeId;
              pendingFocusNodeId = null;
              centerOnNode(id);
              return;
            }
            if (pendingInitialFit) {
              pendingInitialFit = false;
              fitToView();
              return;
            }
          }
          renderChrome();
        })
      : null;
  resizeObserver?.observe(rootEl);

  applyInitialViewport(options.initialFocusNodeId);

  return {
    getText: () => session.getText(),
    getCanvas: () => session.getCanvas(),
    isDirty: () => session.isDirty(),
    markSaved: (savedCanvas?: CanvasDocument) => session.markSaved(savedCanvas),

    applyExternalText(
      text: string,
      samePath: boolean,
      focusNodeId?: string,
    ): { merged: boolean; error?: string } {
      const result = session.applyExternalText(text, samePath);
      if (result.error) {
        if (!samePath) {
          editingNodeId = null;
          editingEdgeId = null;
          renderAll();
        }
        return result;
      }
      if (!samePath) {
        editingNodeId = null;
        editingEdgeId = null;
        applyInitialViewport(focusNodeId);
      } else if (focusNodeId) {
        applyInitialViewport(focusNodeId);
      } else {
        renderAll();
      }
      return result;
    },

    addNode(node: CanvasNode): CanvasNode | null {
      const added = session.addNode(node);
      if (added) {
        session.setSelection({ kind: "nodes", ids: [added.id] });
        notifyDirty();
        renderAll();
      }
      return added;
    },

    updateNode(id: string, patch: Partial<CanvasNode>): boolean {
      const ok = session.updateNode(id, patch);
      if (ok) {
        notifyDirty();
        renderAll();
      }
      return ok;
    },

    replaceNode(id: string, nextNode: CanvasNode): boolean {
      const ok = session.replaceNode(id, nextNode);
      if (ok) {
        notifyDirty();
        renderAll();
      }
      return ok;
    },

    deleteSelection(): boolean {
      const ok = session.deleteSelection();
      if (ok) {
        notifyDirty();
        renderAll();
      }
      return ok;
    },

    startEdit: () => startEditSelection(),
    openSelected: (newWindow = false) => openSelectedNode(newWindow),
    centerOnNode,
    fitToView,

    focus(): void {
      rootEl.focus({ preventScroll: true });
      colorMenuOpen = false;
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      unbindInteractions();
      resizeObserver?.disconnect();
      container.replaceChildren();
    },
  };
}
