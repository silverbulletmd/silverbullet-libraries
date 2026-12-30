import type { CanvasDocument } from "./model.ts";
import type { EdgeRenderMetrics, SelectionState } from "./render.ts";
import {
  PRESET_COLOR_KEYS,
  PRESET_COLOR_NAMES,
  resolveCanvasColor,
} from "./styles.ts";

export type CanvasActionItem = {
  id: string;
  label?: string;
  icon?: string;
  iconSvg?: string;
  title?: string;
  danger?: boolean;
  run: () => void | Promise<void>;
};

export type RenderToolbarParams = {
  toolbarEl: HTMLElement;
  zoomEl: HTMLElement;
  readOnly: boolean;
  corrupt: boolean;
  hasOpenCanvas: boolean;
  getIconSvg?: (name: string) => string | null;
  onAddText: () => void;
  onAddFile: () => void;
  onAddGroup: () => void;
  onFit: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onOpenCanvas?: () => void;
};

export type RenderPopoverParams = {
  popoverEl: HTMLElement;
  canvas: CanvasDocument;
  selection: SelectionState;
  viewport: { x: number; y: number; scale: number };
  viewWidth: number;
  viewHeight: number;
  readOnly: boolean;
  corrupt: boolean;
  colorMenuOpen: boolean;
  edgeMetrics: Map<string, EdgeRenderMetrics>;
  actions: CanvasActionItem[];
  onToggleColorMenu: () => void;
  onSetColor: (color: string | undefined) => void;
};

function makeSep(): HTMLSpanElement {
  const sep = document.createElement("span");
  sep.className = "sb-jc-toolbar-sep";
  return sep;
}

function makeToolbarIconButton(
  iconName: string,
  fallbackLabel: string,
  title: string,
  onClick: () => void,
  getIconSvg?: (name: string) => string | null,
): HTMLButtonElement {
  const svg = getIconSvg?.(iconName);
  const hasSvg = typeof svg === "string" && svg.trimStart().startsWith("<svg");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = hasSvg ? "sb-jc-btn is-icon" : "sb-jc-btn";
  btn.title = title;
  btn.setAttribute("aria-label", title);
  if (hasSvg) {
    btn.innerHTML = svg;
  } else {
    btn.textContent = fallbackLabel;
  }
  btn.addEventListener("pointerdown", (e) => e.stopPropagation());
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick();
  });
  return btn;
}

function makeActionButton(action: CanvasActionItem): HTMLButtonElement {
  const tooltip = action.title ?? action.label ?? action.id;
  const hasSvg =
    typeof action.iconSvg === "string" &&
    action.iconSvg.trimStart().startsWith("<svg");
  const btn = document.createElement("button");
  btn.type = "button";
  const classes = ["sb-jc-btn"];
  if (hasSvg) classes.push("is-icon");
  if (action.danger) classes.push("is-danger");
  btn.className = classes.join(" ");
  btn.title = tooltip;
  btn.setAttribute("aria-label", tooltip);
  if (hasSvg) {
    btn.innerHTML = action.iconSvg as string;
  } else {
    btn.textContent = action.label ?? action.icon ?? action.id;
  }
  btn.addEventListener("pointerdown", (e) => e.stopPropagation());
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    void Promise.resolve(action.run()).catch(console.error);
  });
  return btn;
}

export function renderToolbar(params: RenderToolbarParams): void {
  const {
    toolbarEl,
    zoomEl,
    readOnly,
    corrupt,
    hasOpenCanvas,
    getIconSvg,
    onAddText,
    onAddFile,
    onAddGroup,
    onFit,
    onZoomIn,
    onZoomOut,
    onOpenCanvas,
  } = params;

  toolbarEl.replaceChildren();
  if (!readOnly && !corrupt) {
    toolbarEl.classList.remove("is-hidden");
    toolbarEl.appendChild(
      makeToolbarIconButton(
        "sticky-note",
        "+ Text",
        "Add text card",
        onAddText,
        getIconSvg,
      ),
    );
    toolbarEl.appendChild(
      makeToolbarIconButton(
        "file-text",
        "+ Page",
        "Add page card",
        onAddFile,
        getIconSvg,
      ),
    );
    toolbarEl.appendChild(
      makeToolbarIconButton(
        "square-dashed",
        "+ Group",
        "Add group",
        onAddGroup,
        getIconSvg,
      ),
    );
  } else {
    toolbarEl.classList.add("is-hidden");
  }

  zoomEl.replaceChildren();
  zoomEl.appendChild(
    makeToolbarIconButton(
      "zoom-in",
      "+",
      "Zoom in (Cmd/Ctrl+=)",
      onZoomIn,
      getIconSvg,
    ),
  );
  zoomEl.appendChild(
    makeToolbarIconButton(
      "zoom-out",
      "−",
      "Zoom out (Cmd/Ctrl+-)",
      onZoomOut,
      getIconSvg,
    ),
  );

  const hSep = document.createElement("span");
  hSep.className = "sb-jc-zoom-sep";
  zoomEl.appendChild(hSep);

  zoomEl.appendChild(
    makeToolbarIconButton(
      "scan",
      "Fit",
      "Fit to view (Cmd/Ctrl+0)",
      onFit,
      getIconSvg,
    ),
  );

  if (readOnly && hasOpenCanvas && onOpenCanvas) {
    const openSep = document.createElement("span");
    openSep.className = "sb-jc-zoom-sep";
    zoomEl.appendChild(openSep);
    zoomEl.appendChild(
      makeToolbarIconButton(
        "external-link",
        "Open",
        "Open canvas",
        onOpenCanvas,
        getIconSvg,
      ),
    );
  }
}

function buildColorDropdown(
  currentColor: string | undefined,
  colorMenuOpen: boolean,
  onToggleColorMenu: () => void,
  onSetColor: (color: string | undefined) => void,
): HTMLDivElement {
  const wrap = document.createElement("div");
  wrap.className = "sb-jc-color-dropdown";

  const currentResolved = resolveCanvasColor(currentColor);
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "sb-jc-color-trigger";
  trigger.title = "Color";
  trigger.setAttribute("aria-haspopup", "menu");
  trigger.setAttribute("aria-expanded", colorMenuOpen ? "true" : "false");

  const swatch = document.createElement("span");
  swatch.className = "sb-jc-color-swatch";
  if (currentResolved) {
    swatch.style.backgroundColor = currentResolved.swatch;
    swatch.style.borderColor = currentResolved.border;
  }
  trigger.appendChild(swatch);

  const caret = document.createElement("span");
  caret.className = "sb-jc-color-caret";
  caret.textContent = "▾";
  trigger.appendChild(caret);

  trigger.addEventListener("pointerdown", (e) => e.stopPropagation());
  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    onToggleColorMenu();
  });
  wrap.appendChild(trigger);

  if (colorMenuOpen) {
    const menu = document.createElement("div");
    menu.className = "sb-jc-color-menu";
    menu.setAttribute("role", "menu");
    menu.addEventListener("pointerdown", (e) => e.stopPropagation());

    const makeOption = (
      key: string | undefined,
      label: string,
      swatchColor?: string,
      borderColor?: string,
    ) => {
      const opt = document.createElement("button");
      opt.type = "button";
      opt.className =
        currentColor === key
          ? "sb-jc-color-option is-active"
          : "sb-jc-color-option";
      opt.setAttribute("role", "menuitem");
      const dot = document.createElement("span");
      dot.className = "sb-jc-color-swatch";
      if (swatchColor) dot.style.backgroundColor = swatchColor;
      if (borderColor) dot.style.borderColor = borderColor;
      opt.appendChild(dot);
      const text = document.createElement("span");
      text.textContent = label;
      opt.appendChild(text);
      opt.addEventListener("click", (e) => {
        e.stopPropagation();
        onSetColor(key);
      });
      return opt;
    };

    menu.appendChild(makeOption(undefined, "Default"));
    for (const key of PRESET_COLOR_KEYS) {
      const resolved = resolveCanvasColor(key);
      if (!resolved) continue;
      menu.appendChild(
        makeOption(
          key,
          PRESET_COLOR_NAMES[key] ?? `Color ${key}`,
          resolved.swatch,
          resolved.border,
        ),
      );
    }
    wrap.appendChild(menu);
  }

  return wrap;
}

export function renderPopover(params: RenderPopoverParams): void {
  const {
    popoverEl,
    canvas,
    selection,
    viewport,
    viewWidth,
    viewHeight,
    readOnly,
    corrupt,
    colorMenuOpen,
    edgeMetrics,
    actions,
    onToggleColorMenu,
    onSetColor,
  } = params;

  if (readOnly || corrupt || selection.kind === "none") {
    popoverEl.classList.add("is-hidden");
    popoverEl.replaceChildren();
    return;
  }

  let anchorScreenX = viewWidth / 2;
  let anchorScreenY = 60;
  let fallbackBelowY = 84;
  let currentColor: string | undefined;

  if (selection.kind === "nodes" && selection.ids.length === 1) {
    const node = canvas.nodes.find((n) => n.id === selection.ids[0]);
    if (!node) {
      popoverEl.classList.add("is-hidden");
      return;
    }
    anchorScreenX = (node.x + node.width / 2) * viewport.scale + viewport.x;
    const topClearance =
      node.type === "group" ? Math.max(44, 34 * viewport.scale + 12) : 12;
    anchorScreenY = node.y * viewport.scale + viewport.y - topClearance;
    fallbackBelowY = (node.y + node.height) * viewport.scale + viewport.y + 12;
    currentColor = node.color;
  } else if (selection.kind === "edge") {
    const metrics = edgeMetrics.get(selection.id);
    if (!metrics) {
      popoverEl.classList.add("is-hidden");
      return;
    }
    anchorScreenX = metrics.labelX * viewport.scale + viewport.x;
    anchorScreenY = metrics.labelY * viewport.scale + viewport.y - 16;
    fallbackBelowY = metrics.labelY * viewport.scale + viewport.y + 20;
    currentColor = metrics.edge.color;
  } else {
    popoverEl.classList.add("is-hidden");
    return;
  }

  popoverEl.classList.remove("is-hidden");
  popoverEl.replaceChildren();
  popoverEl.appendChild(
    buildColorDropdown(
      currentColor,
      colorMenuOpen,
      onToggleColorMenu,
      onSetColor,
    ),
  );

  if (actions.length > 0) {
    popoverEl.appendChild(makeSep());
  }
  for (const action of actions) {
    popoverEl.appendChild(makeActionButton(action));
  }

  // Clamp inside viewport; flip below selected item instead of overlapping it.
  const rect = popoverEl.getBoundingClientRect();
  const popW = rect.width || 280;
  const popH = rect.height || 44;
  const margin = 8;
  const left = Math.max(
    margin,
    Math.min(viewWidth - popW - margin, anchorScreenX - popW / 2),
  );
  let top = anchorScreenY - popH;
  if (top < margin) {
    top = fallbackBelowY;
  }
  top = Math.max(margin, Math.min(viewHeight - popH - margin, top));

  popoverEl.style.left = `${Math.round(left)}px`;
  popoverEl.style.top = `${Math.round(top)}px`;
}
