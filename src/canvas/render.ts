import { anchorPoint, bezierEdgePath, nearestSide } from "./geometry.ts";
import type {
  CanvasDocument,
  CanvasEdge,
  CanvasGroupNode,
  CanvasNode,
  CanvasSide,
} from "./model.ts";
import { resolveCanvasColor } from "./styles.ts";

const SVG_NS = "http://www.w3.org/2000/svg";
const SIDES: readonly CanvasSide[] = ["top", "right", "bottom", "left"];

export type EdgeDraft = {
  fromNodeId: string;
  fromSide: CanvasSide;
  cursorX: number;
  cursorY: number;
  targetNodeId?: string;
  targetSide?: CanvasSide;
};

export type SelectionState =
  | { kind: "none" }
  | { kind: "nodes"; ids: string[] }
  | { kind: "edge"; id: string };

export type EdgeRenderMetrics = {
  edge: CanvasEdge;
  d: string;
  labelX: number;
  labelY: number;
};

export type RenderEdgesParams = {
  svgEl: SVGSVGElement;
  labelsEl: HTMLElement;
  canvas: CanvasDocument;
  selection: SelectionState;
  edgeDraft: EdgeDraft | null;
  editingEdgeId: string | null;
  readOnly: boolean;
  onCommitEdgeLabel: (edgeId: string, label: string) => void;
  onCancelEdgeLabel: () => void;
};

export type RenderNodesParams = {
  nodesEl: HTMLElement;
  canvas: CanvasDocument;
  selection: SelectionState;
  penHoverNodeId: string | null;
  editingNodeId: string | null;
  readOnly: boolean;
  markdownCache: Map<string, string>;
  previewCache: Map<string, string>;
  onCommitText: (nodeId: string, text: string) => void;
  onCommitGroupLabel: (nodeId: string, label: string) => void;
  onCancelEdit: () => void;
  onNavigate?: (target: string, newWindow: boolean) => void;
  onOpenUrl?: (url: string) => void;
};

export function stripMdExtension(file: string): string {
  return file.endsWith(".md") ? file.slice(0, -3) : file;
}

function createSvgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
): SVGElementTagNameMap[K] {
  return document.createElementNS(SVG_NS, tag);
}

function sanitizeMarkerId(stroke: string): string {
  return `sb-jc-arrow-${stroke.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
}

function ensureArrowMarker(
  defs: SVGDefsElement,
  created: Set<string>,
  stroke: string,
): string {
  const id = sanitizeMarkerId(stroke);
  if (created.has(id)) {
    return id;
  }
  created.add(id);
  const marker = createSvgEl("marker");
  marker.setAttribute("id", id);
  marker.setAttribute("viewBox", "0 0 10 10");
  marker.setAttribute("refX", "8");
  marker.setAttribute("refY", "5");
  marker.setAttribute("markerWidth", "6");
  marker.setAttribute("markerHeight", "6");
  marker.setAttribute("orient", "auto-start-reverse");

  const path = createSvgEl("path");
  path.setAttribute("d", "M 1 1.5 L 9 5 L 1 8.5 z");
  path.setAttribute("fill", stroke);
  marker.appendChild(path);
  defs.appendChild(marker);
  return id;
}

function bindInlineInput(
  input: HTMLInputElement,
  onCommit: (value: string) => void,
  onCancel: () => void,
): void {
  input.addEventListener("pointerdown", (e) => e.stopPropagation());
  let finished = false;
  const commit = () => {
    if (finished) return;
    finished = true;
    onCommit(input.value.trim());
  };
  input.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Enter") {
      e.preventDefault();
      commit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      finished = true;
      onCancel();
    }
  });
  input.addEventListener("blur", commit);
  queueMicrotask(() => {
    if (!input.isConnected) return;
    input.focus();
    input.select();
  });
}

function oppositeSide(side: CanvasSide): CanvasSide {
  switch (side) {
    case "top":
      return "bottom";
    case "right":
      return "left";
    case "bottom":
      return "top";
    case "left":
      return "right";
  }
}

export function renderEdges(
  params: RenderEdgesParams,
): Map<string, EdgeRenderMetrics> {
  const {
    svgEl,
    labelsEl,
    canvas,
    selection,
    edgeDraft,
    editingEdgeId,
    readOnly,
    onCommitEdgeLabel,
    onCancelEdgeLabel,
  } = params;

  const nodeMap = new Map<string, CanvasNode>();
  for (const node of canvas.nodes) {
    nodeMap.set(node.id, node);
  }

  svgEl.replaceChildren();
  labelsEl.replaceChildren();

  const defs = createSvgEl("defs");
  const createdMarkers = new Set<string>();
  svgEl.appendChild(defs);

  const metricsMap = new Map<string, EdgeRenderMetrics>();

  for (const edge of canvas.edges) {
    const fromNode = nodeMap.get(edge.fromNode);
    const toNode = nodeMap.get(edge.toNode);
    if (!fromNode || !toNode) continue;

    const fallbackSides = nearestSide(fromNode, toNode);
    const fromSide = edge.fromSide ?? fallbackSides.fromSide;
    const toSide = edge.toSide ?? fallbackSides.toSide;
    const fromPt = anchorPoint(fromNode, fromSide);
    const toPt = anchorPoint(toNode, toSide);
    const { d, labelX, labelY } = bezierEdgePath(
      fromPt,
      fromSide,
      toPt,
      toSide,
    );

    metricsMap.set(edge.id, { edge, d, labelX, labelY });

    const isSelected = selection.kind === "edge" && selection.id === edge.id;
    const resolvedColor = resolveCanvasColor(edge.color);
    const strokeColor = isSelected
      ? "var(--jc-accent)"
      : (resolvedColor?.stroke ?? "var(--jc-edge-stroke)");
    const markerId = ensureArrowMarker(defs, createdMarkers, strokeColor);

    const hitPath = createSvgEl("path");
    hitPath.setAttribute("class", "sb-jc-edge-hit");
    hitPath.setAttribute("d", d);
    hitPath.dataset.edgeId = edge.id;
    svgEl.appendChild(hitPath);

    const visiblePath = createSvgEl("path");
    visiblePath.setAttribute(
      "class",
      isSelected ? "sb-jc-edge-path is-selected" : "sb-jc-edge-path",
    );
    visiblePath.setAttribute("d", d);
    if (resolvedColor && !isSelected) {
      visiblePath.style.stroke = resolvedColor.stroke;
    }
    if (edge.toEnd !== "none") {
      visiblePath.setAttribute("marker-end", `url(#${markerId})`);
    }
    if (edge.fromEnd === "arrow") {
      visiblePath.setAttribute("marker-start", `url(#${markerId})`);
    }
    svgEl.appendChild(visiblePath);

    if (editingEdgeId === edge.id && !readOnly) {
      const input = document.createElement("input");
      input.type = "text";
      input.className = "sb-jc-edge-label-input";
      input.value = edge.label ?? "";
      input.placeholder = "Edge label";
      input.style.left = `${labelX}px`;
      input.style.top = `${labelY}px`;
      labelsEl.appendChild(input);
      bindInlineInput(
        input,
        (value) => onCommitEdgeLabel(edge.id, value),
        onCancelEdgeLabel,
      );
    } else if (edge.label) {
      const pill = document.createElement("div");
      pill.className = isSelected
        ? "sb-jc-edge-label is-selected"
        : "sb-jc-edge-label";
      pill.dataset.edgeId = edge.id;
      pill.textContent = edge.label;
      pill.style.left = `${labelX}px`;
      pill.style.top = `${labelY}px`;
      labelsEl.appendChild(pill);
    }
  }

  if (edgeDraft) {
    const fromNode = nodeMap.get(edgeDraft.fromNodeId);
    if (fromNode) {
      const fromPt = anchorPoint(fromNode, edgeDraft.fromSide);
      let toPt = { x: edgeDraft.cursorX, y: edgeDraft.cursorY };
      let toSide: CanvasSide = oppositeSide(edgeDraft.fromSide);
      if (edgeDraft.targetNodeId && edgeDraft.targetNodeId !== fromNode.id) {
        const targetNode = nodeMap.get(edgeDraft.targetNodeId);
        if (targetNode) {
          toSide =
            edgeDraft.targetSide ?? nearestSide(fromNode, targetNode).toSide;
          toPt = anchorPoint(targetNode, toSide);
        }
      }
      const { d } = bezierEdgePath(fromPt, edgeDraft.fromSide, toPt, toSide);
      const previewMarkerId = ensureArrowMarker(
        defs,
        createdMarkers,
        "#2563eb",
      );
      const preview = createSvgEl("path");
      preview.setAttribute("class", "sb-jc-edge-preview");
      preview.setAttribute("d", d);
      preview.setAttribute("marker-end", `url(#${previewMarkerId})`);
      svgEl.appendChild(preview);
    }
  }

  return metricsMap;
}

export function renderNodes(params: RenderNodesParams): void {
  const {
    nodesEl,
    canvas,
    selection,
    penHoverNodeId,
    editingNodeId,
    readOnly,
    markdownCache,
    previewCache,
    onCommitText,
    onCommitGroupLabel,
    onCancelEdit,
    onNavigate,
    onOpenUrl,
  } = params;

  nodesEl.replaceChildren();
  const selectedIds = new Set(selection.kind === "nodes" ? selection.ids : []);

  // Groups render first so they sit behind non-group nodes.
  const orderedNodes = [
    ...canvas.nodes.filter((n) => n.type === "group"),
    ...canvas.nodes.filter((n) => n.type !== "group"),
  ];

  for (const node of orderedNodes) {
    const el = document.createElement("div");
    const classes = ["sb-jc-node"];
    if (node.type === "group") classes.push("is-group");
    if (selectedIds.has(node.id)) classes.push("is-selected");
    if (penHoverNodeId === node.id) classes.push("is-pen-hover");
    if (readOnly) classes.push("is-readonly");
    el.className = classes.join(" ");
    el.dataset.nodeId = node.id;
    el.dataset.nodeType = node.type;
    el.style.left = `${node.x}px`;
    el.style.top = `${node.y}px`;
    el.style.width = `${node.width}px`;
    el.style.height = `${node.height}px`;

    const resolvedColor = resolveCanvasColor(node.color);
    if (resolvedColor) {
      el.style.setProperty("--jc-node-border", resolvedColor.border);
      el.style.setProperty("--jc-node-bg", resolvedColor.bg);
      el.style.setProperty("--jc-node-group-bg", resolvedColor.groupBg);
    }

    if (node.type === "group") {
      renderGroupContent(
        el,
        node,
        editingNodeId === node.id && !readOnly,
        onCommitGroupLabel,
        onCancelEdit,
      );
    } else if (node.type === "text") {
      renderTextContent(
        el,
        node,
        editingNodeId === node.id && !readOnly,
        markdownCache,
        onCommitText,
        onNavigate,
      );
    } else if (node.type === "file") {
      renderFileContent(el, node, previewCache, markdownCache, onNavigate);
    } else if (node.type === "link") {
      renderLinkContent(el, node, onOpenUrl);
    } else {
      const body = document.createElement("div");
      body.className = "sb-jc-node-body";
      body.textContent = `[${(node as { type: string }).type}]`;
      el.appendChild(body);
    }

    if (!readOnly) {
      for (const side of SIDES) {
        const anchor = document.createElement("div");
        anchor.className = "sb-jc-anchor";
        anchor.title = "Drag to connect";
        anchor.dataset.anchorSide = side;
        anchor.dataset.nodeId = node.id;
        el.appendChild(anchor);
      }
      const resize = document.createElement("div");
      resize.className = "sb-jc-resize-handle";
      resize.dataset.resizeHandle = "se";
      resize.dataset.nodeId = node.id;
      el.appendChild(resize);
    }

    nodesEl.appendChild(el);
  }
}

function renderGroupContent(
  el: HTMLElement,
  node: CanvasGroupNode,
  isEditing: boolean,
  onCommitGroupLabel: (nodeId: string, label: string) => void,
  onCancelEdit: () => void,
): void {
  if (isEditing) {
    const input = document.createElement("input");
    input.type = "text";
    input.className = "sb-jc-group-label-input";
    input.value = node.label ?? "";
    input.placeholder = "Group label";
    el.appendChild(input);
    bindInlineInput(
      input,
      (value) => onCommitGroupLabel(node.id, value),
      onCancelEdit,
    );
  } else {
    const label = document.createElement("div");
    label.className = "sb-jc-group-label";
    label.dataset.groupLabel = "true";
    label.dataset.nodeId = node.id;
    label.textContent = node.label || "Group";
    el.appendChild(label);
  }
}

function renderMarkdownBody(
  body: HTMLElement,
  rawText: string,
  markdownCache: Map<string, string>,
  onNavigate?: (target: string, newWindow: boolean) => void,
): void {
  const cachedHtml = markdownCache.get(rawText);
  if (cachedHtml !== undefined) {
    body.innerHTML = cachedHtml;
    body.addEventListener("pointerdown", (e) => {
      if ((e.target as HTMLElement | null)?.closest("a")) {
        e.stopPropagation();
      }
    });
    body.addEventListener("click", (e) => {
      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target || !onNavigate) return;
      const dataHref = target.getAttribute("data-href");
      const href = target.getAttribute("href");
      if (dataHref) {
        e.preventDefault();
        e.stopPropagation();
        onNavigate(dataHref, e.metaKey || e.ctrlKey);
      } else if (href && !/^https?:\/\//i.test(href)) {
        e.preventDefault();
        e.stopPropagation();
        let targetRef = href.replace(/^\/+/, "");
        try {
          targetRef = decodeURIComponent(targetRef);
        } catch {
          // keep raw href if malformed encoding
        }
        onNavigate(stripMdExtension(targetRef), e.metaKey || e.ctrlKey);
      }
    });
  } else {
    body.style.whiteSpace = "pre-wrap";
    body.textContent = rawText;
  }
}

function renderTextContent(
  el: HTMLElement,
  node: Extract<CanvasNode, { type: "text" }>,
  isEditing: boolean,
  markdownCache: Map<string, string>,
  onCommitText: (nodeId: string, text: string) => void,
  onNavigate?: (target: string, newWindow: boolean) => void,
): void {
  if (isEditing) {
    const textarea = document.createElement("textarea");
    textarea.className = "sb-jc-textarea";
    textarea.value = node.text;
    textarea.addEventListener("pointerdown", (e) => e.stopPropagation());
    let finished = false;
    const commit = () => {
      if (finished) return;
      finished = true;
      onCommitText(node.id, textarea.value);
    };
    textarea.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (
        e.key === "Escape" ||
        ((e.metaKey || e.ctrlKey) && e.key === "Enter")
      ) {
        e.preventDefault();
        commit();
      }
    });
    textarea.addEventListener("blur", commit);
    el.appendChild(textarea);
    const focusTextarea = () => {
      if (!textarea.isConnected) return;
      textarea.focus();
      const len = textarea.value.length;
      textarea.setSelectionRange(len, len);
    };
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(focusTextarea);
    } else {
      queueMicrotask(focusTextarea);
    }
    return;
  }

  const body = document.createElement("div");
  body.className = "sb-jc-node-body";
  renderMarkdownBody(body, node.text, markdownCache, onNavigate);
  el.appendChild(body);
}

function renderFileContent(
  el: HTMLElement,
  node: Extract<CanvasNode, { type: "file" }>,
  previewCache: Map<string, string>,
  markdownCache: Map<string, string>,
  onNavigate?: (target: string, newWindow: boolean) => void,
): void {
  const header = document.createElement("div");
  header.className = "sb-jc-node-header";

  const title = document.createElement("span");
  title.className = "sb-jc-node-title";
  title.textContent = stripMdExtension(node.file);
  title.title = node.file;
  header.appendChild(title);

  if (onNavigate) {
    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "sb-jc-node-action-btn";
    openBtn.textContent = "Open";
    openBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    openBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const target = node.subpath
        ? `${stripMdExtension(node.file)}${node.subpath}`
        : stripMdExtension(node.file);
      onNavigate(target, e.metaKey || e.ctrlKey);
    });
    header.appendChild(openBtn);
  }

  el.appendChild(header);

  const body = document.createElement("div");
  body.className = "sb-jc-node-body sb-jc-file-preview";
  const preview = previewCache.get(node.file) ?? "";
  if (node.file.endsWith(".md") && preview) {
    renderMarkdownBody(body, preview, markdownCache, onNavigate);
  } else {
    body.style.whiteSpace = "pre-wrap";
    body.textContent = preview;
  }
  el.appendChild(body);
}

function renderLinkContent(
  el: HTMLElement,
  node: Extract<CanvasNode, { type: "link" }>,
  onOpenUrl?: (url: string) => void,
): void {
  const header = document.createElement("div");
  header.className = "sb-jc-node-header";

  const title = document.createElement("span");
  title.className = "sb-jc-node-title";
  try {
    title.textContent = new URL(node.url).hostname;
  } catch {
    title.textContent = node.url;
  }
  title.title = node.url;
  header.appendChild(title);

  const openBtn = document.createElement("button");
  openBtn.type = "button";
  openBtn.className = "sb-jc-node-action-btn";
  openBtn.textContent = "Open";
  openBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
  openBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (onOpenUrl) {
      onOpenUrl(node.url);
    } else if (typeof window !== "undefined") {
      window.open(node.url, "_blank", "noopener,noreferrer");
    }
  });
  header.appendChild(openBtn);
  el.appendChild(header);

  const body = document.createElement("div");
  body.className = "sb-jc-node-body sb-jc-link-url";
  body.textContent = node.url;
  el.appendChild(body);
}
