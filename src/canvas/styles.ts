export const PRESET_COLOR_KEYS = ["1", "2", "3", "4", "5", "6"] as const;

export const PRESET_COLOR_NAMES: Record<string, string> = {
  "1": "Red",
  "2": "Orange",
  "3": "Yellow",
  "4": "Green",
  "5": "Cyan",
  "6": "Purple",
};

export type ResolvedCanvasColor = {
  border: string;
  bg: string;
  groupBg: string;
  stroke: string;
  swatch: string;
};

const PRESET_MAP: Record<string, ResolvedCanvasColor> = {
  "1": {
    border: "#e05252",
    bg: "color-mix(in srgb, #e05252 10%, var(--panel-background-color, #ffffff))",
    groupBg: "rgba(224, 82, 82, 0.08)",
    stroke: "#e05252",
    swatch: "#e05252",
  },
  "2": {
    border: "#e08b3e",
    bg: "color-mix(in srgb, #e08b3e 10%, var(--panel-background-color, #ffffff))",
    groupBg: "rgba(224, 139, 62, 0.08)",
    stroke: "#e08b3e",
    swatch: "#e08b3e",
  },
  "3": {
    border: "#d9b736",
    bg: "color-mix(in srgb, #d9b736 12%, var(--panel-background-color, #ffffff))",
    groupBg: "rgba(217, 183, 54, 0.10)",
    stroke: "#c9a422",
    swatch: "#d9b736",
  },
  "4": {
    border: "#48a868",
    bg: "color-mix(in srgb, #48a868 10%, var(--panel-background-color, #ffffff))",
    groupBg: "rgba(72, 168, 104, 0.08)",
    stroke: "#48a868",
    swatch: "#48a868",
  },
  "5": {
    border: "#3ca7bd",
    bg: "color-mix(in srgb, #3ca7bd 10%, var(--panel-background-color, #ffffff))",
    groupBg: "rgba(60, 167, 189, 0.08)",
    stroke: "#3ca7bd",
    swatch: "#3ca7bd",
  },
  "6": {
    border: "#9067c6",
    bg: "color-mix(in srgb, #9067c6 10%, var(--panel-background-color, #ffffff))",
    groupBg: "rgba(144, 103, 198, 0.08)",
    stroke: "#9067c6",
    swatch: "#9067c6",
  },
};

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export function resolveCanvasColor(color?: string): ResolvedCanvasColor | null {
  if (!color) {
    return null;
  }
  if (Object.hasOwn(PRESET_MAP, color)) {
    return PRESET_MAP[color];
  }
  if (HEX_COLOR_RE.test(color)) {
    return {
      border: color,
      bg: `color-mix(in srgb, ${color} 10%, var(--panel-background-color, #ffffff))`,
      groupBg: `color-mix(in srgb, ${color} 8%, transparent)`,
      stroke: color,
      swatch: color,
    };
  }
  return null;
}

const STYLE_ELEMENT_ID = "sb-canvas-styles";

export const CANVAS_EDITOR_CSS = `
.sb-jc-root {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 240px;
  overflow: hidden;
  outline: none;
  font-family: var(--ui-font, system-ui, -apple-system, sans-serif);
  font-size: 14px;
  line-height: 1.45;
  background-color: var(--root-background-color, #f8f9fa);
  color: var(--root-color, #1e1e1e);
  --jc-accent: var(--editor-caret-color, #3b82f6);
  --jc-card-bg: var(--panel-background-color, #ffffff);
  --jc-card-border: var(--ui-surface-border-color, var(--panel-border-color, #d0d7de));
  --jc-muted: color-mix(in srgb, var(--root-color, #1e1e1e) 55%, transparent);
  --jc-grid-dot: color-mix(in srgb, var(--root-color, #1e1e1e) 14%, transparent);
  --jc-edge-stroke: color-mix(in srgb, var(--root-color, #1e1e1e) 45%, transparent);
}

.sb-jc-viewport {
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
  background-image: radial-gradient(circle, var(--jc-grid-dot) 1.2px, transparent 1.2px);
  background-size: var(--jc-grid-size, 24px) var(--jc-grid-size, 24px);
  background-position: var(--jc-grid-x, 0px) var(--jc-grid-y, 0px);
}

.sb-jc-viewport.is-panning {
  cursor: grabbing;
}

.sb-jc-viewport.is-connecting {
  cursor: crosshair;
}

.sb-jc-world {
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0 0;
  will-change: transform;
}

.sb-jc-edges-svg {
  position: absolute;
  left: 0;
  top: 0;
  width: 1px;
  height: 1px;
  overflow: visible;
  pointer-events: none;
  z-index: 2;
}

.sb-jc-edge-hit {
  fill: none;
  stroke: transparent;
  stroke-width: 18;
  pointer-events: stroke;
  cursor: pointer;
}

.sb-jc-root.is-connecting .sb-jc-edges-svg {
  z-index: 10;
}

.sb-jc-root.is-connecting .sb-jc-edge-hit {
  pointer-events: none;
}

.sb-jc-edge-path {
  fill: none;
  stroke: var(--jc-edge-stroke);
  stroke-width: 2;
  stroke-linecap: round;
  pointer-events: none;
}

.sb-jc-edge-path.is-selected {
  stroke: var(--jc-accent);
  stroke-width: 3;
}

.sb-jc-edge-preview {
  fill: none;
  stroke: var(--jc-accent);
  stroke-width: 2.5;
  stroke-dasharray: 6 4;
  stroke-linecap: round;
  pointer-events: none;
}

.sb-jc-edge-labels {
  position: absolute;
  left: 0;
  top: 0;
  pointer-events: none;
  z-index: 4;
}

.sb-jc-edge-label {
  position: absolute;
  transform: translate(-50%, -50%);
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 1.3;
  white-space: nowrap;
  background: var(--jc-card-bg);
  color: var(--root-color, #1e1e1e);
  border: 1px solid var(--jc-card-border);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  pointer-events: auto;
  cursor: pointer;
}

.sb-jc-edge-label.is-selected {
  border-color: var(--jc-accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--jc-accent) 25%, transparent);
}

.sb-jc-edge-label-input {
  position: absolute;
  transform: translate(-50%, -50%);
  min-width: 96px;
  padding: 3px 8px;
  border-radius: 6px;
  border: 1.5px solid var(--jc-accent);
  background: var(--jc-card-bg);
  color: var(--root-color, #1e1e1e);
  font: inherit;
  font-size: 12px;
  pointer-events: auto;
  touch-action: auto;
  user-select: text;
  -webkit-user-select: text;
  outline: none;
}

.sb-jc-nodes {
  position: absolute;
  left: 0;
  top: 0;
}

.sb-jc-node {
  position: absolute;
  box-sizing: border-box;
  border-radius: 8px;
  border: 1.5px solid var(--jc-node-border, var(--jc-card-border));
  background: var(--jc-node-bg, var(--jc-card-bg));
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.07);
  display: flex;
  flex-direction: column;
  z-index: 3;
  cursor: move;
  touch-action: none;
}

.sb-jc-node.is-group {
  z-index: 1;
  background: var(--jc-node-group-bg, color-mix(in srgb, var(--root-color, #1e1e1e) 4%, transparent));
  border-style: dashed;
  box-shadow: none;
}

.sb-jc-node.is-selected {
  z-index: 3;
  border-color: var(--jc-accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--jc-accent) 30%, transparent), 0 4px 14px rgba(0, 0, 0, 0.12);
}

.sb-jc-node.is-group.is-selected {
  z-index: 1;
}

.sb-jc-node.is-readonly {
  cursor: default;
}

.sb-jc-group-label {
  position: absolute;
  top: -28px;
  left: 4px;
  max-width: calc(100% - 8px);
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--root-color, #1e1e1e);
  background: var(--jc-card-bg);
  border: 1px solid var(--jc-node-border, var(--jc-card-border));
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: grab;
}

.sb-jc-group-label-input {
  position: absolute;
  top: -30px;
  left: 4px;
  min-width: 120px;
  padding: 2px 8px;
  border-radius: 6px;
  border: 1.5px solid var(--jc-accent);
  background: var(--jc-card-bg);
  color: var(--root-color, #1e1e1e);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  touch-action: auto;
  user-select: text;
  -webkit-user-select: text;
  outline: none;
}

.sb-jc-node-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-bottom: 1px solid color-mix(in srgb, var(--jc-card-border) 60%, transparent);
  font-weight: 600;
  font-size: 13px;
  flex: 0 0 auto;
}

.sb-jc-node-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.sb-jc-node-action-btn {
  flex: 0 0 auto;
  padding: 2px 8px;
  border-radius: 5px;
  border: 1px solid var(--jc-card-border);
  background: var(--jc-card-bg);
  color: var(--root-color, #1e1e1e);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.sb-jc-node-action-btn:hover {
  border-color: var(--jc-accent);
}

.sb-jc-node-body {
  flex: 1 1 auto;
  min-height: 0;
  padding: 10px 12px;
  overflow: auto;
  word-break: break-word;
  touch-action: none;
}

.sb-jc-node-body p:first-child,
.sb-jc-node-body h1:first-child,
.sb-jc-node-body h2:first-child,
.sb-jc-node-body h3:first-child,
.sb-jc-node-body ul:first-child,
.sb-jc-node-body ol:first-child {
  margin-top: 0;
}

.sb-jc-node-body p:last-child {
  margin-bottom: 0;
}

.sb-jc-node-body a {
  color: var(--jc-accent);
  text-decoration: underline;
  cursor: pointer;
}

.sb-jc-file-preview {
  font-size: 13px;
}

.sb-jc-link-url {
  font-size: 12px;
  color: var(--jc-muted);
  word-break: break-all;
}

.sb-jc-textarea {
  flex: 1 1 auto;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: none;
  border-radius: 6px;
  resize: none;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: 1.45;
  outline: none;
  touch-action: auto;
  user-select: text;
  -webkit-user-select: text;
}

.sb-jc-anchor {
  position: absolute;
  width: 24px;
  height: 24px;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: crosshair;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.12s ease;
  z-index: 5;
}

.sb-jc-anchor::after {
  content: "";
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--jc-card-bg);
  border: 2px solid var(--jc-accent);
  box-sizing: border-box;
  transition: transform 0.1s ease, background-color 0.1s ease;
}

.sb-jc-anchor:hover::after {
  transform: scale(1.35);
  background: var(--jc-accent);
}

.sb-jc-anchor[data-anchor-side="top"] {
  left: 50%;
  top: 0;
}

.sb-jc-anchor[data-anchor-side="right"] {
  left: 100%;
  top: 50%;
}

.sb-jc-anchor[data-anchor-side="bottom"] {
  left: 50%;
  top: 100%;
}

.sb-jc-anchor[data-anchor-side="left"] {
  left: 0;
  top: 50%;
}

.sb-jc-node:hover .sb-jc-anchor,
.sb-jc-node.is-selected .sb-jc-anchor,
.sb-jc-node.is-pen-hover .sb-jc-anchor,
.sb-jc-root.is-connecting .sb-jc-anchor {
  opacity: 1;
  pointer-events: auto;
}

.sb-jc-resize-handle {
  position: absolute;
  right: -10px;
  bottom: -10px;
  width: 24px;
  height: 24px;
  cursor: nwse-resize;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  z-index: 5;
}

.sb-jc-resize-handle::after {
  content: "";
  width: 10px;
  height: 10px;
  border-radius: 2px;
  background: var(--jc-card-bg);
  border: 2px solid var(--jc-accent);
  box-sizing: border-box;
}

.sb-jc-node:hover .sb-jc-resize-handle,
.sb-jc-node.is-selected .sb-jc-resize-handle,
.sb-jc-node.is-pen-hover .sb-jc-resize-handle {
  opacity: 1;
  pointer-events: auto;
}

.sb-jc-toolbar {
  position: absolute;
  left: 50%;
  bottom: calc(14px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: var(--ui-radius-lg, 8px);
  background: var(--root-background-color, #ffffff);
  border: 1px solid var(--ui-surface-border-color, var(--jc-card-border));
  box-shadow: var(--ui-shadow-popover, 0 4px 14px rgba(0, 0, 0, 0.12));
  z-index: 20;
}

.sb-jc-toolbar.is-hidden {
  display: none;
}

.sb-jc-zoom-controls {
  position: absolute;
  right: 12px;
  bottom: calc(14px + env(safe-area-inset-bottom, 0px));
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  padding: 3px;
  border-radius: var(--ui-radius-lg, 8px);
  background: var(--root-background-color, #ffffff);
  border: 1px solid var(--ui-surface-border-color, var(--jc-card-border));
  box-shadow: var(--ui-shadow-popover, 0 4px 14px rgba(0, 0, 0, 0.12));
  z-index: 20;
}

.sb-jc-zoom-sep {
  width: 18px;
  height: 1px;
  background: var(--ui-surface-border-color, var(--jc-card-border));
  margin: 2px 0;
}

.sb-jc-toolbar-sep {
  width: 1px;
  height: 18px;
  background: var(--ui-surface-border-color, var(--jc-card-border));
  margin: 0 3px;
}

.sb-jc-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 28px;
  padding: 4px 8px;
  border-radius: var(--ui-radius-sm, 5px);
  border: 0;
  background: transparent;
  color: var(--subtle-color, var(--jc-muted));
  font: inherit;
  font-size: 13px;
  cursor: pointer;
  white-space: nowrap;
}

.sb-jc-btn:hover,
.sb-jc-btn:focus-visible {
  background: color-mix(in srgb, var(--root-color, #1e1e1e) 7%, transparent);
  color: var(--root-color, #1e1e1e);
}

.sb-jc-btn:active {
  background: color-mix(in srgb, var(--root-color, #1e1e1e) 12%, transparent);
}

.sb-jc-btn.is-icon {
  width: 30px;
  height: 28px;
  min-width: 30px;
  padding: 0;
}

.sb-jc-btn.is-icon svg {
  width: 15px;
  height: 15px;
  display: block;
  flex-shrink: 0;
}

.sb-jc-btn.is-danger {
  color: var(--alert-error-color, #d93025);
}

.sb-jc-btn.is-danger:hover {
  color: var(--alert-error-color, #d93025);
}

.sb-jc-popover {
  position: absolute;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  max-width: calc(100% - 16px);
  gap: 2px;
  padding: 3px;
  border-radius: var(--ui-radius-lg, 8px);
  background: var(--root-background-color, #ffffff);
  border: 1px solid var(--ui-surface-border-color, var(--jc-card-border));
  box-shadow: var(--ui-shadow-popover, 0 4px 14px rgba(0, 0, 0, 0.14));
  z-index: 25;
}

.sb-jc-popover.is-hidden {
  display: none;
}

.sb-jc-color-dropdown {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.sb-jc-color-trigger {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 32px;
  padding: 4px 8px;
  border-radius: 7px;
  border: 1px solid var(--jc-card-border);
  background: transparent;
  color: var(--root-color, #1e1e1e);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.sb-jc-color-trigger:hover {
  background: color-mix(in srgb, var(--root-color, #1e1e1e) 8%, transparent);
}

.sb-jc-color-swatch {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1.5px solid var(--jc-card-border);
  background: var(--jc-card-bg);
  flex-shrink: 0;
}

.sb-jc-color-caret {
  font-size: 10px;
  opacity: 0.7;
  line-height: 1;
}

.sb-jc-color-menu {
  position: absolute;
  left: 0;
  top: calc(100% + 6px);
  min-width: 132px;
  padding: 4px;
  border-radius: 10px;
  background: var(--jc-card-bg);
  border: 1px solid var(--jc-card-border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
  display: flex;
  flex-direction: column;
  gap: 2px;
  z-index: 35;
}

.sb-jc-color-option {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 6px 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--root-color, #1e1e1e);
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}

.sb-jc-color-option:hover {
  background: color-mix(in srgb, var(--root-color, #1e1e1e) 8%, transparent);
}

.sb-jc-color-option.is-active {
  background: color-mix(in srgb, var(--jc-accent) 14%, transparent);
  font-weight: 600;
}

.sb-jc-error-banner {
  position: absolute;
  top: 12px;
  left: 50%;
  transform: translateX(-50%);
  max-width: calc(100% - 32px);
  padding: 10px 14px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--alert-error-color, #d93025) 14%, var(--jc-card-bg));
  border: 1px solid var(--alert-error-color, #d93025);
  color: var(--root-color, #1e1e1e);
  font-size: 13px;
  z-index: 30;
}

.sb-jc-error-banner.is-hidden {
  display: none;
}

@media (pointer: coarse) {
  .sb-jc-btn {
    min-width: 44px;
    min-height: 44px;
    padding: 6px 12px;
  }

  .sb-jc-node-action-btn {
    min-width: 44px;
    min-height: 44px;
    padding: 6px 10px;
  }

  .sb-jc-anchor {
    width: 44px;
    height: 44px;
  }

  .sb-jc-anchor::after {
    width: 14px;
    height: 14px;
  }

  .sb-jc-resize-handle {
    right: -20px;
    bottom: -20px;
    width: 44px;
    height: 44px;
  }

  .sb-jc-resize-handle::after {
    width: 14px;
    height: 14px;
  }

  .sb-jc-color-trigger {
    min-height: 44px;
    padding: 6px 10px;
  }

  .sb-jc-color-option {
    min-height: 40px;
    padding: 8px 10px;
  }
}
`;

export function ensureCanvasStyles(container?: HTMLElement): void {
  if (typeof document === "undefined") {
    return;
  }
  const rootNode = container?.getRootNode?.();
  if (rootNode && rootNode instanceof ShadowRoot) {
    if (!rootNode.getElementById(STYLE_ELEMENT_ID)) {
      const style = document.createElement("style");
      style.id = STYLE_ELEMENT_ID;
      style.textContent = CANVAS_EDITOR_CSS;
      rootNode.appendChild(style);
    }
    return;
  }
  if (!document.getElementById(STYLE_ELEMENT_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ELEMENT_ID;
    style.textContent = CANVAS_EDITOR_CSS;
    document.head.appendChild(style);
  }
}
