// biome-ignore-all lint: generated bundle
// biome-ignore-all format: generated bundle
// biome-ignore-all assist: generated bundle
var Pe=["1","2","3","4","5","6"],Te={1:"Red",2:"Orange",3:"Yellow",4:"Green",5:"Cyan",6:"Purple"},Ne={1:{border:"#e05252",bg:"color-mix(in srgb, #e05252 10%, var(--panel-background-color, #ffffff))",groupBg:"rgba(224, 82, 82, 0.08)",stroke:"#e05252",swatch:"#e05252"},2:{border:"#e08b3e",bg:"color-mix(in srgb, #e08b3e 10%, var(--panel-background-color, #ffffff))",groupBg:"rgba(224, 139, 62, 0.08)",stroke:"#e08b3e",swatch:"#e08b3e"},3:{border:"#d9b736",bg:"color-mix(in srgb, #d9b736 12%, var(--panel-background-color, #ffffff))",groupBg:"rgba(217, 183, 54, 0.10)",stroke:"#c9a422",swatch:"#d9b736"},4:{border:"#48a868",bg:"color-mix(in srgb, #48a868 10%, var(--panel-background-color, #ffffff))",groupBg:"rgba(72, 168, 104, 0.08)",stroke:"#48a868",swatch:"#48a868"},5:{border:"#3ca7bd",bg:"color-mix(in srgb, #3ca7bd 10%, var(--panel-background-color, #ffffff))",groupBg:"rgba(60, 167, 189, 0.08)",stroke:"#3ca7bd",swatch:"#3ca7bd"},6:{border:"#9067c6",bg:"color-mix(in srgb, #9067c6 10%, var(--panel-background-color, #ffffff))",groupBg:"rgba(144, 103, 198, 0.08)",stroke:"#9067c6",swatch:"#9067c6"}},Ze=/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;function B(e){return e?Object.hasOwn(Ne,e)?Ne[e]:Ze.test(e)?{border:e,bg:`color-mix(in srgb, ${e} 10%, var(--panel-background-color, #ffffff))`,groupBg:`color-mix(in srgb, ${e} 8%, transparent)`,stroke:e,swatch:e}:null:null}var ee="sb-canvas-styles",Ie=`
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
`;function Me(e){if(typeof document>"u")return;let o=e?.getRootNode?.();if(o&&o instanceof ShadowRoot){if(!o.getElementById(ee)){let r=document.createElement("style");r.id=ee,r.textContent=Ie,o.appendChild(r)}return}if(!document.getElementById(ee)){let r=document.createElement("style");r.id=ee,r.textContent=Ie,document.head.appendChild(r)}}function qe(){let e=document.createElement("span");return e.className="sb-jc-toolbar-sep",e}function H(e,o,r,s,i){let t=i?.(e),d=typeof t=="string"&&t.trimStart().startsWith("<svg"),l=document.createElement("button");return l.type="button",l.className=d?"sb-jc-btn is-icon":"sb-jc-btn",l.title=r,l.setAttribute("aria-label",r),d?l.innerHTML=t:l.textContent=o,l.addEventListener("pointerdown",v=>v.stopPropagation()),l.addEventListener("click",v=>{v.stopPropagation(),s()}),l}function Je(e){let o=e.title??e.label??e.id,r=typeof e.iconSvg=="string"&&e.iconSvg.trimStart().startsWith("<svg"),s=document.createElement("button");s.type="button";let i=["sb-jc-btn"];return r&&i.push("is-icon"),e.danger&&i.push("is-danger"),s.className=i.join(" "),s.title=o,s.setAttribute("aria-label",o),r?s.innerHTML=e.iconSvg:s.textContent=e.label??e.icon??e.id,s.addEventListener("pointerdown",t=>t.stopPropagation()),s.addEventListener("click",t=>{t.stopPropagation(),Promise.resolve(e.run()).catch(console.error)}),s}function Ae(e){let{toolbarEl:o,zoomEl:r,readOnly:s,corrupt:i,hasOpenCanvas:t,getIconSvg:d,onAddText:l,onAddFile:v,onAddGroup:c,onFit:m,onZoomIn:y,onZoomOut:k,onOpenCanvas:I}=e;o.replaceChildren(),!s&&!i?(o.classList.remove("is-hidden"),o.appendChild(H("sticky-note","+ Text","Add text card",l,d)),o.appendChild(H("file-text","+ Page","Add page card",v,d)),o.appendChild(H("square-dashed","+ Group","Add group",c,d))):o.classList.add("is-hidden"),r.replaceChildren(),r.appendChild(H("zoom-in","+","Zoom in (Cmd/Ctrl+=)",y,d)),r.appendChild(H("zoom-out","\u2212","Zoom out (Cmd/Ctrl+-)",k,d));let E=document.createElement("span");if(E.className="sb-jc-zoom-sep",r.appendChild(E),r.appendChild(H("scan","Fit","Fit to view (Cmd/Ctrl+0)",m,d)),s&&t&&I){let S=document.createElement("span");S.className="sb-jc-zoom-sep",r.appendChild(S),r.appendChild(H("external-link","Open","Open canvas",I,d))}}function Qe(e,o,r,s){let i=document.createElement("div");i.className="sb-jc-color-dropdown";let t=B(e),d=document.createElement("button");d.type="button",d.className="sb-jc-color-trigger",d.title="Color",d.setAttribute("aria-haspopup","menu"),d.setAttribute("aria-expanded",o?"true":"false");let l=document.createElement("span");l.className="sb-jc-color-swatch",t&&(l.style.backgroundColor=t.swatch,l.style.borderColor=t.border),d.appendChild(l);let v=document.createElement("span");if(v.className="sb-jc-color-caret",v.textContent="\u25BE",d.appendChild(v),d.addEventListener("pointerdown",c=>c.stopPropagation()),d.addEventListener("click",c=>{c.stopPropagation(),r()}),i.appendChild(d),o){let c=document.createElement("div");c.className="sb-jc-color-menu",c.setAttribute("role","menu"),c.addEventListener("pointerdown",y=>y.stopPropagation());let m=(y,k,I,E)=>{let S=document.createElement("button");S.type="button",S.className=e===y?"sb-jc-color-option is-active":"sb-jc-color-option",S.setAttribute("role","menuitem");let h=document.createElement("span");h.className="sb-jc-color-swatch",I&&(h.style.backgroundColor=I),E&&(h.style.borderColor=E),S.appendChild(h);let x=document.createElement("span");return x.textContent=k,S.appendChild(x),S.addEventListener("click",P=>{P.stopPropagation(),s(y)}),S};c.appendChild(m(void 0,"Default"));for(let y of Pe){let k=B(y);k&&c.appendChild(m(y,Te[y]??`Color ${y}`,k.swatch,k.border))}i.appendChild(c)}return i}function Le(e){let{popoverEl:o,canvas:r,selection:s,viewport:i,viewWidth:t,viewHeight:d,readOnly:l,corrupt:v,colorMenuOpen:c,edgeMetrics:m,actions:y,onToggleColorMenu:k,onSetColor:I}=e;if(l||v||s.kind==="none"){o.classList.add("is-hidden"),o.replaceChildren();return}let E=t/2,S=60,h=84,x;if(s.kind==="nodes"&&s.ids.length===1){let w=r.nodes.find(T=>T.id===s.ids[0]);if(!w){o.classList.add("is-hidden");return}E=(w.x+w.width/2)*i.scale+i.x;let N=w.type==="group"?Math.max(44,34*i.scale+12):12;S=w.y*i.scale+i.y-N,h=(w.y+w.height)*i.scale+i.y+12,x=w.color}else if(s.kind==="edge"){let w=m.get(s.id);if(!w){o.classList.add("is-hidden");return}E=w.labelX*i.scale+i.x,S=w.labelY*i.scale+i.y-16,h=w.labelY*i.scale+i.y+20,x=w.edge.color}else{o.classList.add("is-hidden");return}o.classList.remove("is-hidden"),o.replaceChildren(),o.appendChild(Qe(x,c,k,I)),y.length>0&&o.appendChild(qe());for(let w of y)o.appendChild(Je(w));let P=o.getBoundingClientRect(),n=P.width||280,a=P.height||44,u=8,b=Math.max(u,Math.min(t-n-u,E-n/2)),C=S-a;C<u&&(C=h),C=Math.max(u,Math.min(d-a-u,C)),o.style.left=`${Math.round(b)}px`,o.style.top=`${Math.round(C)}px`}function et(e,o){if(e.type==="group"&&o.width*o.height<=e.width*e.height)return!1;let r=e.x+e.width/2,s=e.y+e.height/2;return r>=o.x&&r<=o.x+o.width&&s>=o.y&&s<=o.y+o.height}function De(e,o){return o.filter(r=>r.id!==e.id&&et(r,e))}function W(e,o){switch(o){case"top":return{x:e.x+e.width/2,y:e.y};case"right":return{x:e.x+e.width,y:e.y+e.height/2};case"bottom":return{x:e.x+e.width/2,y:e.y+e.height};case"left":return{x:e.x,y:e.y+e.height/2}}}function q(e,o){let r=o.x+o.width/2-(e.x+e.width/2),s=o.y+o.height/2-(e.y+e.height/2);return Math.abs(r)>=Math.abs(s)?r>=0?{fromSide:"right",toSide:"left"}:{fromSide:"left",toSide:"right"}:s>=0?{fromSide:"bottom",toSide:"top"}:{fromSide:"top",toSide:"bottom"}}function ze(e){switch(e){case"top":return{x:0,y:-1};case"right":return{x:1,y:0};case"bottom":return{x:0,y:1};case"left":return{x:-1,y:0}}}function ce(e,o,r,s){let i=Math.hypot(r.x-e.x,r.y-e.y),t=Math.max(40,Math.min(200,i*.4)),d=ze(o),l=ze(s),v=e.x+d.x*t,c=e.y+d.y*t,m=r.x+l.x*t,y=r.y+l.y*t,k=`M ${e.x} ${e.y} C ${v} ${c}, ${m} ${y}, ${r.x} ${r.y}`,I=.125*e.x+.375*v+.375*m+.125*r.x,E=.125*e.y+.375*c+.375*y+.125*r.y;return{d:k,labelX:I,labelY:E}}function Oe(e,o,r,s=40){if(e.length===0)return{x:0,y:0,scale:1};let i=Number.POSITIVE_INFINITY,t=Number.POSITIVE_INFINITY,d=Number.NEGATIVE_INFINITY,l=Number.NEGATIVE_INFINITY;for(let x of e)x.x<i&&(i=x.x),x.y<t&&(t=x.y),x.x+x.width>d&&(d=x.x+x.width),x.y+x.height>l&&(l=x.y+x.height);let v=Math.max(1,d-i),c=Math.max(1,l-t),m=Math.max(1,o-s*2),y=Math.max(1,r-s*2),k=Math.min(1,m/v,y/c),I=(i+d)/2,E=(t+l)/2,S=o/2-I*k,h=r/2-E*k;return{x:S,y:h,scale:k}}var tt=["top","right","bottom","left"];function Re(e,o,r,s=18){let i=[];for(let t=o.length-1;t>=0;t--){let d=o[t];d.id!==r&&d.type!=="group"&&i.push(d)}for(let t=o.length-1;t>=0;t--){let d=o[t];d.id!==r&&d.type==="group"&&i.push(d)}for(let t of i){let d,l=s;for(let v of tt){let c=W(t,v),m=Math.hypot(e.x-c.x,e.y-c.y);m<=l&&(l=m,d=v)}if(d)return{nodeId:t.id,anchorSide:d};if(e.x>=t.x&&e.x<=t.x+t.width&&e.y>=t.y&&e.y<=t.y+t.height)return{nodeId:t.id}}return{}}function F(){let e=new Uint8Array(8);if(typeof globalThis.crypto?.getRandomValues=="function")globalThis.crypto.getRandomValues(e);else for(let r=0;r<e.length;r++)e[r]=Math.floor(Math.random()*256);let o="";for(let r of e)o+=r.toString(16).padStart(2,"0");return o}function ne(){return{nodes:[],edges:[]}}function nt(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function oe(e){if(e.trim()==="")return{ok:!0,canvas:ne()};let o;try{o=JSON.parse(e)}catch(s){return{ok:!1,error:s instanceof Error?s.message:String(s)}}return nt(o)?o.nodes!==void 0&&!Array.isArray(o.nodes)?{ok:!1,error:"Canvas 'nodes' must be an array"}:o.edges!==void 0&&!Array.isArray(o.edges)?{ok:!1,error:"Canvas 'edges' must be an array"}:{ok:!0,canvas:{...o,nodes:o.nodes??[],edges:o.edges??[]}}:{ok:!1,error:"Canvas JSON must be an object"}}function te(e){let o=Math.round(e);return o===0?0:o}function pe(e){let o={...e,nodes:e.nodes.map(r=>({...r,x:te(r.x),y:te(r.y),width:te(r.width),height:te(r.height)})),edges:e.edges.map(r=>({...r}))};return`${JSON.stringify(o,null,2)}
`}function _(e,o){if(Object.is(e,o))return!0;if(typeof e!=typeof o||e===null||o===null)return!1;if(Array.isArray(e)||Array.isArray(o)){if(!Array.isArray(e)||!Array.isArray(o)||e.length!==o.length)return!1;for(let r=0;r<e.length;r++)if(!_(e[r],o[r]))return!1;return!0}if(typeof e=="object"&&typeof o=="object"){let r=e,s=o,i=Object.keys(r),t=Object.keys(s);if(i.length!==t.length)return!1;for(let d of i)if(!Object.hasOwn(s,d)||!_(r[d],s[d]))return!1;return!0}return!1}function le(e,o,r,s){let i=new Set([...Object.keys(e),...Object.keys(o),...Object.keys(r)]),t={};for(let d of i){if(s?.has(d))continue;let l=Object.hasOwn(e,d),v=Object.hasOwn(o,d),c=Object.hasOwn(r,d),m=v!==l||v&&!_(o[d],e[d]),y=c!==l||c&&!_(r[d],e[d]);m?v&&(t[d]=structuredClone(o[d])):y?c&&(t[d]=structuredClone(r[d])):l&&(t[d]=structuredClone(e[d]))}return t}function Ye(e,o,r){let s=new Map;for(let c of e)s.set(c.id,c);let i=new Map;for(let c of o)i.set(c.id,c);let t=new Map;for(let c of r)t.set(c.id,c);let d=[],l=new Set;for(let c of o)l.has(c.id)||(l.add(c.id),d.push(c.id));for(let c of r)l.has(c.id)||(l.add(c.id),d.push(c.id));let v=[];for(let c of d){let m=s.get(c),y=i.get(c),k=t.get(c);m!==void 0?y!==void 0&&k!==void 0?v.push(le(m,y,k)):y!==void 0?_(y,m)||v.push(structuredClone(y)):k!==void 0&&(_(k,m)||v.push(structuredClone(k))):y!==void 0&&k!==void 0?v.push(le({},y,k)):y!==void 0?v.push(structuredClone(y)):k!==void 0&&v.push(structuredClone(k))}return v}var ot=new Set(["nodes","edges"]);function ue(e,o,r){let s=le(e,o,r,ot),i=Ye(e.nodes,o.nodes,r.nodes),t=new Set(i.map(l=>l.id)),d=Ye(e.edges,o.edges,r.edges).filter(l=>t.has(l.fromNode)&&t.has(l.toNode));return{...s,nodes:i,edges:d}}function J(e,o,r){return Math.max(o,Math.min(r,e))}function ge(e,o,r,s,i,t=.1,d=4){let l=Math.hypot(r.x-o.x,r.y-o.y),v=Math.hypot(i.x-s.x,i.y-s.y),c=(o.x+r.x)/2,m=(o.y+r.y)/2,y=(s.x+i.x)/2,k=(s.y+i.y)/2,I=l>0?v/l:1,E=J(e.scale*I,t,d),S=(c-e.x)/e.scale,h=(m-e.y)/e.scale;return{x:y-S*E,y:k-h*E,scale:E}}function fe(){let e=new Map,o=new Map,r=new Map;function s(i){return i==="touch"?e:i==="pen"?o:r}return{down(i,t,d,l,v){t==="touch"&&v===!0&&e.clear(),s(t).set(i,{pointerId:i,pointerType:t,x:d,y:l,prevX:d,prevY:l})},move(i,t,d){let l=e.get(i)??o.get(i)??r.get(i);l&&(l.prevX=l.x,l.prevY=l.y,l.x=t,l.y=d)},up(i){e.delete(i),o.delete(i),r.delete(i)},clear(){e.clear(),o.clear(),r.clear()},commitPinchStep(){for(let i of e.values())i.prevX=i.x,i.prevY=i.y},isPinching(){return e.size>=2&&o.size===0},getPinchPair(){if(e.size<2||o.size>0)return null;let i=e.values(),t=i.next().value,d=i.next().value;return!t||!d?null:[t,d]},hasActivePen(){return o.size>0},touchCount(){return e.size}}}function He(e){let{rootEl:o,viewportEl:r,session:s,readOnly:i}=e,t=fe(),d=null;function l(){return!i&&!s.isCorrupt()}function v(n,a,u){let b=Date.now();return d&&d.key===n&&b-d.time<350&&Math.hypot(a-d.x,u-d.y)<24?(d=null,!0):(d={time:b,key:n,x:a,y:u},!1)}function c(n,a,u){let b=e.clientToWorld(n,a),C=s.getViewport().scale||1;return Re(b,s.getCanvas().nodes,u,18/C)}function m(n){let a=s.getViewport();e.setGesture({kind:"pan",pointerId:n.pointerId,startX:n.clientX,startY:n.clientY,origVpX:a.x,origVpY:a.y})}function y(n){if(n.pointerType==="mouse"&&n.button!==0&&n.button!==1)return;let a=n.target;if(a?.closest(".sb-jc-textarea")||a?.closest(".sb-jc-group-label-input")||a?.closest(".sb-jc-edge-label-input")||a?.closest(".sb-jc-node-body a"))return;if(o.focus({preventScroll:!0}),e.closeColorMenu(),t.down(n.pointerId,n.pointerType,n.clientX,n.clientY,n.isPrimary),t.isPinching()){t.commitPinchStep(),e.setGesture({kind:"pinch"});try{r.setPointerCapture(n.pointerId)}catch{}e.renderAll();return}if(n.pointerType==="touch"&&t.hasActivePen())return;try{r.setPointerCapture(n.pointerId)}catch{}if(n.pointerType==="mouse"&&n.button===1){m(n),e.renderAll();return}let u=a?.closest("[data-anchor-side]");if(l()&&u?.dataset.nodeId&&u.dataset.anchorSide){let N=e.clientToWorld(n.clientX,n.clientY);e.setGesture({kind:"connect",pointerId:n.pointerId,draft:{fromNodeId:u.dataset.nodeId,fromSide:u.dataset.anchorSide,cursorX:N.x,cursorY:N.y}}),e.renderAll();return}let b=a?.closest("[data-resize-handle]");if(l()&&b?.dataset.nodeId){let N=s.getCanvas().nodes.find(T=>T.id===b.dataset.nodeId);if(N){s.setSelection({kind:"nodes",ids:[N.id]}),e.setGesture({kind:"resize",pointerId:n.pointerId,nodeId:N.id,startClientX:n.clientX,startClientY:n.clientY,origX:N.x,origY:N.y,origW:N.width,origH:N.height,minW:N.type==="group"?160:120,minH:N.type==="group"?100:60,snapshotTaken:!1}),e.renderAll();return}}let C=a?.closest("[data-edge-id]");if(C?.dataset.edgeId){let N=C.dataset.edgeId;s.setSelection({kind:"edge",id:N}),e.setEditingNode(null),l()&&v(`edge:${N}`,n.clientX,n.clientY)&&(n.preventDefault(),e.setEditingEdge(N)),e.setGesture({kind:"none"}),e.renderAll();return}let w=a?.closest("[data-node-id]");if(w?.dataset.nodeId){let N=w.dataset.nodeId,T=s.getCanvas().nodes.find(L=>L.id===N);if(T){if(s.setSelection({kind:"nodes",ids:[N]}),e.setEditingEdge(null),v(`node:${N}`,n.clientX,n.clientY)){if(l()&&(T.type==="text"||T.type==="group")){n.preventDefault(),e.setEditingNode(N),e.setGesture({kind:"none"}),e.renderAll();return}if(T.type==="file"||T.type==="link"){n.preventDefault(),e.setGesture({kind:"none"}),e.openSelectedNode(n.metaKey||n.ctrlKey);return}}if(l()){let L=[T];T.type==="group"&&L.push(...De(T,s.getCanvas().nodes)),e.setGesture({kind:"drag-nodes",pointerId:n.pointerId,startClientX:n.clientX,startClientY:n.clientY,snapshotTaken:!1,entries:L.map(O=>({id:O.id,origX:O.x,origY:O.y}))})}else m(n);e.renderAll();return}}if(l()&&v("bg",n.clientX,n.clientY)){n.preventDefault(),e.setGesture({kind:"none"}),e.addTextAtWorld(e.clientToWorld(n.clientX,n.clientY));return}s.setSelection({kind:"none"}),e.setEditingNode(null),e.setEditingEdge(null),m(n),e.renderAll()}function k(n){if(n.pointerType==="pen"&&n.buttons===0){let b=c(n.clientX,n.clientY).nodeId??null;b!==e.getPenHoverNodeId()&&(e.setPenHoverNodeId(b),e.renderAll());return}t.move(n.pointerId,n.clientX,n.clientY);let a=e.getGesture();if(a.kind==="pinch"){let u=t.getPinchPair();if(!u)return;let[b,C]=u,w=r.getBoundingClientRect(),N=ge(s.getViewport(),{x:b.prevX-w.left,y:b.prevY-w.top},{x:C.prevX-w.left,y:C.prevY-w.top},{x:b.x-w.left,y:b.y-w.top},{x:C.x-w.left,y:C.y-w.top});t.commitPinchStep(),s.setViewport(N),e.renderChrome();return}if(a.kind==="pan"&&a.pointerId===n.pointerId){let u=s.getViewport();s.setViewport({x:a.origVpX+(n.clientX-a.startX),y:a.origVpY+(n.clientY-a.startY),scale:u.scale}),e.renderChrome();return}if(a.kind==="drag-nodes"&&a.pointerId===n.pointerId){let u=n.clientX-a.startClientX,b=n.clientY-a.startClientY;if(!a.snapshotTaken&&Math.hypot(u,b)<3)return;a.snapshotTaken||(s.pushSnapshot(),a.snapshotTaken=!0);let C=s.getViewport().scale,w=u/C,N=b/C;s.moveNodes(a.entries.map(T=>({id:T.id,x:Math.round(T.origX+w),y:Math.round(T.origY+N)})),!1),e.syncNodeRects();return}if(a.kind==="resize"&&a.pointerId===n.pointerId){let u=n.clientX-a.startClientX,b=n.clientY-a.startClientY;if(!a.snapshotTaken&&Math.hypot(u,b)<3)return;a.snapshotTaken||(s.pushSnapshot(),a.snapshotTaken=!0);let C=s.getViewport().scale;s.resizeNode(a.nodeId,{x:a.origX,y:a.origY,width:Math.max(a.minW,Math.round(a.origW+u/C)),height:Math.max(a.minH,Math.round(a.origH+b/C))},!1),e.syncNodeRects();return}if(a.kind==="connect"&&a.pointerId===n.pointerId){let u=e.clientToWorld(n.clientX,n.clientY),b=c(n.clientX,n.clientY,a.draft.fromNodeId);a.draft.cursorX=u.x,a.draft.cursorY=u.y,b.nodeId&&b.nodeId!==a.draft.fromNodeId?(a.draft.targetNodeId=b.nodeId,a.draft.targetSide=b.anchorSide):(a.draft.targetNodeId=void 0,a.draft.targetSide=void 0),e.renderEdgesOnly()}}function I(n){t.up(n.pointerId);try{r.hasPointerCapture(n.pointerId)&&r.releasePointerCapture(n.pointerId)}catch{}let a=e.getGesture();if(a.kind==="pinch"){t.isPinching()||e.setGesture({kind:"none"}),e.renderChrome();return}if((a.kind==="drag-nodes"||a.kind==="resize")&&a.pointerId===n.pointerId){let u=a.snapshotTaken;e.setGesture({kind:"none"}),u&&e.onDirty(),e.renderAll();return}if(a.kind==="connect"&&a.pointerId===n.pointerId){let u=a.draft;e.setGesture({kind:"none"});let b=c(n.clientX,n.clientY,u.fromNodeId),C=b.nodeId??u.targetNodeId;if(C&&C!==u.fromNodeId){let w=s.getCanvas().nodes,N=w.find(L=>L.id===u.fromNodeId),T=w.find(L=>L.id===C);if(N&&T){let L=b.anchorSide??u.targetSide??q(N,T).toSide,O={id:F(),fromNode:u.fromNodeId,fromSide:u.fromSide,toNode:C,toSide:L,toEnd:"arrow"};s.addEdge(O)&&(s.setSelection({kind:"edge",id:O.id}),e.onDirty())}}e.renderAll();return}a.kind==="pan"&&a.pointerId===n.pointerId&&(e.setGesture({kind:"none"}),e.renderChrome())}function E(n){n.pointerType==="pen"&&e.getPenHoverNodeId()!==null&&(e.setPenHoverNodeId(null),e.renderAll())}function S(n){if(n.target?.closest(".sb-jc-textarea"))return;n.preventDefault();let u=r.getBoundingClientRect(),b=n.clientX-u.left,C=n.clientY-u.top;if(n.ctrlKey||n.metaKey)e.zoomAroundScreenPoint(Math.exp(-n.deltaY*.01),b,C);else if(n.deltaMode!==0)e.zoomAroundScreenPoint(n.deltaY<0?1.12:1/1.12,b,C);else{let w=s.getViewport();s.setViewport({x:w.x-n.deltaX,y:w.y-n.deltaY,scale:w.scale}),e.renderChrome()}}function h(n){let a=document.activeElement;if(a&&(a.tagName==="TEXTAREA"||a.tagName==="INPUT"))return;let u=n.metaKey||n.ctrlKey,b=n.key.toLowerCase();if(u&&b==="z"){n.preventDefault(),(n.shiftKey?s.redo():s.undo())&&(e.onDirty(),e.renderAll());return}if(u&&b==="y"){n.preventDefault(),s.redo()&&(e.onDirty(),e.renderAll());return}if(u&&n.key==="0"){n.preventDefault(),e.fitToView();return}if(u&&(n.key==="="||n.key==="+")){n.preventDefault(),e.zoomBy(1.2);return}if(u&&n.key==="-"){n.preventDefault(),e.zoomBy(1/1.2);return}if(n.key==="Delete"||n.key==="Backspace"){s.deleteSelection()&&(n.preventDefault(),e.onDirty(),e.renderAll());return}if(n.key==="Enter"){s.getSelection().kind!=="none"&&(n.preventDefault(),e.startEditSelection());return}n.key==="Escape"&&(n.preventDefault(),e.setEditingNode(null),e.setEditingEdge(null),s.setSelection({kind:"none"}),e.renderAll())}function x(n){t.up(n.pointerId)}function P(){t.clear(),e.getGesture().kind!=="none"&&(e.setGesture({kind:"none"}),e.renderChrome())}return r.addEventListener("pointerdown",y),r.addEventListener("pointermove",k),r.addEventListener("pointerup",I),r.addEventListener("pointercancel",I),r.addEventListener("lostpointercapture",I),r.addEventListener("pointerleave",E),r.addEventListener("wheel",S,{passive:!1}),o.addEventListener("keydown",h),window.addEventListener("pointerup",x),window.addEventListener("pointercancel",x),window.addEventListener("blur",P),()=>{t.clear(),r.removeEventListener("pointerdown",y),r.removeEventListener("pointermove",k),r.removeEventListener("pointerup",I),r.removeEventListener("pointercancel",I),r.removeEventListener("lostpointercapture",I),r.removeEventListener("pointerleave",E),r.removeEventListener("wheel",S),o.removeEventListener("keydown",h),window.removeEventListener("pointerup",x),window.removeEventListener("pointercancel",x),window.removeEventListener("blur",P)}}var rt="http://www.w3.org/2000/svg",it=["top","right","bottom","left"];function X(e){return e.endsWith(".md")?e.slice(0,-3):e}function K(e){return document.createElementNS(rt,e)}function st(e){return`sb-jc-arrow-${e.replace(/[^a-zA-Z0-9_-]/g,"_")}`}function Xe(e,o,r){let s=st(r);if(o.has(s))return s;o.add(s);let i=K("marker");i.setAttribute("id",s),i.setAttribute("viewBox","0 0 10 10"),i.setAttribute("refX","8"),i.setAttribute("refY","5"),i.setAttribute("markerWidth","6"),i.setAttribute("markerHeight","6"),i.setAttribute("orient","auto-start-reverse");let t=K("path");return t.setAttribute("d","M 1 1.5 L 9 5 L 1 8.5 z"),t.setAttribute("fill",r),i.appendChild(t),e.appendChild(i),s}function Ve(e,o,r){e.addEventListener("pointerdown",t=>t.stopPropagation());let s=!1,i=()=>{s||(s=!0,o(e.value.trim()))};e.addEventListener("keydown",t=>{t.stopPropagation(),t.key==="Enter"?(t.preventDefault(),i()):t.key==="Escape"&&(t.preventDefault(),s=!0,r())}),e.addEventListener("blur",i),queueMicrotask(()=>{e.isConnected&&(e.focus(),e.select())})}function at(e){switch(e){case"top":return"bottom";case"right":return"left";case"bottom":return"top";case"left":return"right"}}function Ge(e){let{svgEl:o,labelsEl:r,canvas:s,selection:i,edgeDraft:t,editingEdgeId:d,readOnly:l,onCommitEdgeLabel:v,onCancelEdgeLabel:c}=e,m=new Map;for(let E of s.nodes)m.set(E.id,E);o.replaceChildren(),r.replaceChildren();let y=K("defs"),k=new Set;o.appendChild(y);let I=new Map;for(let E of s.edges){let S=m.get(E.fromNode),h=m.get(E.toNode);if(!S||!h)continue;let x=q(S,h),P=E.fromSide??x.fromSide,n=E.toSide??x.toSide,a=W(S,P),u=W(h,n),{d:b,labelX:C,labelY:w}=ce(a,P,u,n);I.set(E.id,{edge:E,d:b,labelX:C,labelY:w});let N=i.kind==="edge"&&i.id===E.id,T=B(E.color),L=N?"var(--jc-accent)":T?.stroke??"var(--jc-edge-stroke)",O=Xe(y,k,L),V=K("path");V.setAttribute("class","sb-jc-edge-hit"),V.setAttribute("d",b),V.dataset.edgeId=E.id,o.appendChild(V);let z=K("path");if(z.setAttribute("class",N?"sb-jc-edge-path is-selected":"sb-jc-edge-path"),z.setAttribute("d",b),T&&!N&&(z.style.stroke=T.stroke),E.toEnd!=="none"&&z.setAttribute("marker-end",`url(#${O})`),E.fromEnd==="arrow"&&z.setAttribute("marker-start",`url(#${O})`),o.appendChild(z),d===E.id&&!l){let D=document.createElement("input");D.type="text",D.className="sb-jc-edge-label-input",D.value=E.label??"",D.placeholder="Edge label",D.style.left=`${C}px`,D.style.top=`${w}px`,r.appendChild(D),Ve(D,re=>v(E.id,re),c)}else if(E.label){let D=document.createElement("div");D.className=N?"sb-jc-edge-label is-selected":"sb-jc-edge-label",D.dataset.edgeId=E.id,D.textContent=E.label,D.style.left=`${C}px`,D.style.top=`${w}px`,r.appendChild(D)}}if(t){let E=m.get(t.fromNodeId);if(E){let S=W(E,t.fromSide),h={x:t.cursorX,y:t.cursorY},x=at(t.fromSide);if(t.targetNodeId&&t.targetNodeId!==E.id){let u=m.get(t.targetNodeId);u&&(x=t.targetSide??q(E,u).toSide,h=W(u,x))}let{d:P}=ce(S,t.fromSide,h,x),n=Xe(y,k,"#2563eb"),a=K("path");a.setAttribute("class","sb-jc-edge-preview"),a.setAttribute("d",P),a.setAttribute("marker-end",`url(#${n})`),o.appendChild(a)}}return I}function $e(e){let{nodesEl:o,canvas:r,selection:s,penHoverNodeId:i,editingNodeId:t,readOnly:d,markdownCache:l,previewCache:v,onCommitText:c,onCommitGroupLabel:m,onCancelEdit:y,onNavigate:k,onOpenUrl:I}=e;o.replaceChildren();let E=new Set(s.kind==="nodes"?s.ids:[]),S=[...r.nodes.filter(h=>h.type==="group"),...r.nodes.filter(h=>h.type!=="group")];for(let h of S){let x=document.createElement("div"),P=["sb-jc-node"];h.type==="group"&&P.push("is-group"),E.has(h.id)&&P.push("is-selected"),i===h.id&&P.push("is-pen-hover"),d&&P.push("is-readonly"),x.className=P.join(" "),x.dataset.nodeId=h.id,x.dataset.nodeType=h.type,x.style.left=`${h.x}px`,x.style.top=`${h.y}px`,x.style.width=`${h.width}px`,x.style.height=`${h.height}px`;let n=B(h.color);if(n&&(x.style.setProperty("--jc-node-border",n.border),x.style.setProperty("--jc-node-bg",n.bg),x.style.setProperty("--jc-node-group-bg",n.groupBg)),h.type==="group")dt(x,h,t===h.id&&!d,m,y);else if(h.type==="text")ct(x,h,t===h.id&&!d,l,c,k);else if(h.type==="file")lt(x,h,v,l,k);else if(h.type==="link")pt(x,h,I);else{let a=document.createElement("div");a.className="sb-jc-node-body",a.textContent=`[${h.type}]`,x.appendChild(a)}if(!d){for(let u of it){let b=document.createElement("div");b.className="sb-jc-anchor",b.title="Drag to connect",b.dataset.anchorSide=u,b.dataset.nodeId=h.id,x.appendChild(b)}let a=document.createElement("div");a.className="sb-jc-resize-handle",a.dataset.resizeHandle="se",a.dataset.nodeId=h.id,x.appendChild(a)}o.appendChild(x)}}function dt(e,o,r,s,i){if(r){let t=document.createElement("input");t.type="text",t.className="sb-jc-group-label-input",t.value=o.label??"",t.placeholder="Group label",e.appendChild(t),Ve(t,d=>s(o.id,d),i)}else{let t=document.createElement("div");t.className="sb-jc-group-label",t.dataset.groupLabel="true",t.dataset.nodeId=o.id,t.textContent=o.label||"Group",e.appendChild(t)}}function Be(e,o,r,s){let i=r.get(o);i!==void 0?(e.innerHTML=i,e.addEventListener("pointerdown",t=>{t.target?.closest("a")&&t.stopPropagation()}),e.addEventListener("click",t=>{let d=t.target?.closest("a");if(!d||!s)return;let l=d.getAttribute("data-href"),v=d.getAttribute("href");if(l)t.preventDefault(),t.stopPropagation(),s(l,t.metaKey||t.ctrlKey);else if(v&&!/^https?:\/\//i.test(v)){t.preventDefault(),t.stopPropagation();let c=v.replace(/^\/+/,"");try{c=decodeURIComponent(c)}catch{}s(X(c),t.metaKey||t.ctrlKey)}})):(e.style.whiteSpace="pre-wrap",e.textContent=o)}function ct(e,o,r,s,i,t){if(r){let l=document.createElement("textarea");l.className="sb-jc-textarea",l.value=o.text,l.addEventListener("pointerdown",y=>y.stopPropagation());let v=!1,c=()=>{v||(v=!0,i(o.id,l.value))};l.addEventListener("keydown",y=>{y.stopPropagation(),(y.key==="Escape"||(y.metaKey||y.ctrlKey)&&y.key==="Enter")&&(y.preventDefault(),c())}),l.addEventListener("blur",c),e.appendChild(l);let m=()=>{if(!l.isConnected)return;l.focus();let y=l.value.length;l.setSelectionRange(y,y)};typeof requestAnimationFrame=="function"?requestAnimationFrame(m):queueMicrotask(m);return}let d=document.createElement("div");d.className="sb-jc-node-body",Be(d,o.text,s,t),e.appendChild(d)}function lt(e,o,r,s,i){let t=document.createElement("div");t.className="sb-jc-node-header";let d=document.createElement("span");if(d.className="sb-jc-node-title",d.textContent=X(o.file),d.title=o.file,t.appendChild(d),i){let c=document.createElement("button");c.type="button",c.className="sb-jc-node-action-btn",c.textContent="Open",c.addEventListener("pointerdown",m=>m.stopPropagation()),c.addEventListener("click",m=>{m.stopPropagation();let y=o.subpath?`${X(o.file)}${o.subpath}`:X(o.file);i(y,m.metaKey||m.ctrlKey)}),t.appendChild(c)}e.appendChild(t);let l=document.createElement("div");l.className="sb-jc-node-body sb-jc-file-preview";let v=r.get(o.file)??"";o.file.endsWith(".md")&&v?Be(l,v,s,i):(l.style.whiteSpace="pre-wrap",l.textContent=v),e.appendChild(l)}function pt(e,o,r){let s=document.createElement("div");s.className="sb-jc-node-header";let i=document.createElement("span");i.className="sb-jc-node-title";try{i.textContent=new URL(o.url).hostname}catch{i.textContent=o.url}i.title=o.url,s.appendChild(i);let t=document.createElement("button");t.type="button",t.className="sb-jc-node-action-btn",t.textContent="Open",t.addEventListener("pointerdown",l=>l.stopPropagation()),t.addEventListener("click",l=>{l.stopPropagation(),r?r(o.url):typeof window<"u"&&window.open(o.url,"_blank","noopener,noreferrer")}),s.appendChild(t),e.appendChild(s);let d=document.createElement("div");d.className="sb-jc-node-body sb-jc-link-url",d.textContent=o.url,e.appendChild(d)}var ut=100;function me(e,o={}){let r=o.readOnly??!1,s=o.maxHistory??ut,i=oe(e),t=!i.ok,d=i.ok?void 0:i.error,l=i.ok?"":e,v=i.ok?structuredClone(i.canvas):ne(),c=structuredClone(v),m=!1,y={x:0,y:0,scale:1},k={kind:"none"},I=[],E=[];function S(){return!r&&!t}function h(){S()&&(I.push(structuredClone(c)),I.length>s&&I.shift(),E=[])}function x(){if(k.kind==="nodes"){let n=new Set(c.nodes.map(u=>u.id)),a=k.ids.filter(u=>n.has(u));k=a.length>0?{kind:"nodes",ids:a}:{kind:"none"}}else if(k.kind==="edge"){let n=k.id;c.edges.some(a=>a.id===n)||(k={kind:"none"})}}function P(n){t=!1,d=void 0,l="",v=structuredClone(n),c=structuredClone(n),m=!1,I=[],E=[],k={kind:"none"}}return{getCanvas:()=>c,getText:()=>t?l:pe(c),isDirty:()=>m,isCorrupt:()=>t,getParseError:()=>d,getViewport:()=>({...y}),setViewport(n){y={x:n.x,y:n.y,scale:J(n.scale,.1,4)}},getSelection:()=>k,setSelection(n){k=n},pushSnapshot:h,replaceDocument(n){return r?!1:(t?(t=!1,d=void 0,l=""):h(),c=structuredClone(n),m=!0,x(),!0)},addNode(n){if(!S())return null;h();let a=structuredClone(n);return c.nodes.push(a),m=!0,a},updateNode(n,a,u=!0){if(!S())return!1;let b=c.nodes.findIndex(w=>w.id===n);if(b===-1)return!1;u&&h();let C={...c.nodes[b],...a};for(let[w,N]of Object.entries(a))N===void 0&&delete C[w];return c.nodes[b]=C,m=!0,!0},replaceNode(n,a,u=!0){if(!S())return!1;let b=c.nodes.findIndex(C=>C.id===n);return b===-1?!1:(u&&h(),c.nodes[b]=structuredClone(a),m=!0,!0)},moveNodes(n,a=!0){if(!S()||n.length===0)return!1;let u=new Map(n.map(C=>[C.id,C]));if(!c.nodes.some(C=>{let w=u.get(C.id);return w&&(C.x!==w.x||C.y!==w.y)}))return!1;a&&h();for(let C of c.nodes){let w=u.get(C.id);w&&(C.x=w.x,C.y=w.y)}return m=!0,!0},resizeNode(n,a,u=!0){if(!S())return!1;let b=c.nodes.find(C=>C.id===n);return b?(u&&h(),b.x=a.x,b.y=a.y,b.width=a.width,b.height=a.height,m=!0,!0):!1},addEdge(n){if(!S()||n.fromNode===n.toNode)return null;let a=c.nodes.some(C=>C.id===n.fromNode),u=c.nodes.some(C=>C.id===n.toNode);if(!a||!u)return null;h();let b=structuredClone(n);return c.edges.push(b),m=!0,b},updateEdge(n,a,u=!0){if(!S())return!1;let b=c.edges.findIndex(w=>w.id===n);if(b===-1)return!1;u&&h();let C={...c.edges[b],...a};for(let[w,N]of Object.entries(a))N===void 0&&delete C[w];return c.edges[b]=C,m=!0,!0},deleteNodes(n){if(!S()||n.length===0)return!1;let a=new Set(n);return c.nodes.some(u=>a.has(u.id))?(h(),c.nodes=c.nodes.filter(u=>!a.has(u.id)),c.edges=c.edges.filter(u=>!a.has(u.fromNode)&&!a.has(u.toNode)),m=!0,x(),!0):!1},deleteEdge(n){return!S()||!c.edges.some(a=>a.id===n)?!1:(h(),c.edges=c.edges.filter(a=>a.id!==n),m=!0,x(),!0)},deleteSelection(){return!S()||k.kind==="none"?!1:k.kind==="nodes"?this.deleteNodes(k.ids):this.deleteEdge(k.id)},canUndo:()=>S()&&I.length>0,canRedo:()=>S()&&E.length>0,undo(){if(!S()||I.length===0)return!1;let n=I.pop();return n?(E.push(structuredClone(c)),c=n,m=!0,x(),!0):!1},redo(){if(!S()||E.length===0)return!1;let n=E.pop();return n?(I.push(structuredClone(c)),c=n,m=!0,x(),!0):!1},markSaved(n){t||(v=structuredClone(n??c),m=!1)},applyExternalText(n,a){let u=oe(n);if(!u.ok)return a||(P(ne()),t=!0,d=u.error,l=n),{merged:!1,error:u.error};let b=structuredClone(u.canvas);return!a||t?(P(b),{merged:!1}):m?(c=structuredClone(ue(v,c,b)),v=structuredClone(b),x(),{merged:!0}):(c=structuredClone(b),v=structuredClone(b),x(),{merged:!1})}}}function Rt(e){let{container:o,initialText:r,readOnly:s=!1,callbacks:i={}}=e;Me(o);let t=me(r,{readOnly:s}),d=!1,l=null,v=null,c=null,m=!1,y="",k={kind:"none"},I=new Map,E=new Map,S=new Set,h=new Map,x=new Set;o.replaceChildren();let P=document.createElement("div");P.className="sb-jc-root",P.tabIndex=0;let n=document.createElement("div");n.className="sb-jc-viewport";let a=document.createElement("div");a.className="sb-jc-world";let u=document.createElement("div");u.className="sb-jc-nodes";let b=document.createElementNS("http://www.w3.org/2000/svg","svg");b.setAttribute("class","sb-jc-edges-svg");let C=document.createElement("div");C.className="sb-jc-edge-labels",a.appendChild(u),a.appendChild(b),a.appendChild(C),n.appendChild(a);let w=document.createElement("div");w.className="sb-jc-toolbar";let N=document.createElement("div");N.className="sb-jc-zoom-controls";let T=document.createElement("div");T.className="sb-jc-popover is-hidden";let L=document.createElement("div");L.className="sb-jc-error-banner is-hidden",P.appendChild(n),P.appendChild(w),P.appendChild(N),P.appendChild(T),P.appendChild(L),o.appendChild(P);function O(){let p=n.getBoundingClientRect();return{width:p.width||800,height:p.height||600}}function V(p,f){let g=n.getBoundingClientRect(),j=t.getViewport();return{x:(p-g.left-j.x)/j.scale,y:(f-g.top-j.y)/j.scale}}function z(){i.onDirty?.()}function D(){let p=t.getViewport();a.style.transform=`translate(${p.x}px, ${p.y}px) scale(${p.scale})`;let f=Math.max(8,24*p.scale);n.style.setProperty("--jc-grid-size",`${f}px`),n.style.setProperty("--jc-grid-x",`${p.x%f}px`),n.style.setProperty("--jc-grid-y",`${p.y%f}px`),n.classList.toggle("is-panning",k.kind==="pan")}function re(){let p=t.getCanvas();if(i.renderMarkdown){let f=g=>{!E.has(g)&&!S.has(g)&&(S.add(g),Promise.resolve(i.renderMarkdown(g)).then(j=>{S.delete(g),!d&&(E.set(g,j),v===null&&c===null&&M())}).catch(()=>S.delete(g)))};for(let g of p.nodes)if(g.type==="text")f(g.text);else if(g.type==="file"&&g.file.endsWith(".md")){let j=h.get(g.file);j&&f(j)}}if(i.readPagePreview){for(let f of p.nodes)if(f.type==="file"&&!h.has(f.file)&&!x.has(f.file)){let g=f.file;x.add(g),Promise.resolve(i.readPagePreview(g)).then(j=>{x.delete(g),!d&&(h.set(g,j??""),v===null&&c===null&&M())}).catch(()=>x.delete(g))}}}function We(p,f){if(s||t.isCorrupt()||!i.getActions)return[];let g=null;if(f.kind==="nodes"&&f.ids.length===1){let A=p.nodes.find(R=>R.id===f.ids[0]);A&&(g={kind:"node",node:structuredClone(A)})}else if(f.kind==="edge"){let A=p.edges.find(R=>R.id===f.id);A&&(g={kind:"edge",edge:structuredClone(A)})}if(!g)return[];let j=i.getActions(g);return Array.isArray(j)?j:[]}function G(){if(d)return;D();let p=t.getCanvas(),f=t.getSelection(),g=t.getViewport(),{width:j,height:A}=O();Ae({toolbarEl:w,zoomEl:N,readOnly:s,corrupt:t.isCorrupt(),hasOpenCanvas:!!i.openCanvas,getIconSvg:i.getIconSvg,onAddText:()=>ye("text"),onAddFile:()=>{Fe()},onAddGroup:()=>ye("group"),onFit:()=>U(),onZoomIn:()=>se(1.2),onZoomOut:()=>se(1/1.2),onOpenCanvas:i.openCanvas});let R=v!==null||c!==null?{kind:"none"}:f,Q=R.kind==="nodes"?`nodes:${R.ids.join(",")}`:R.kind==="edge"?`edge:${R.id}`:"none";Q!==y&&(y=Q,m=!1),Le({popoverEl:T,canvas:p,selection:R,viewport:g,viewWidth:j,viewHeight:A,readOnly:s,corrupt:t.isCorrupt(),colorMenuOpen:m,edgeMetrics:I,actions:We(p,R),onToggleColorMenu(){m=!m,G()},onSetColor(Se){m=!1;let Z=t.getSelection();if(Z.kind==="nodes"&&Z.ids.length>0){let je=!1;for(let Ue of Z.ids)t.updateNode(Ue,{color:Se})&&(je=!0);je&&z()}else Z.kind==="edge"&&t.updateEdge(Z.id,{color:Se})&&z();M()}})}function ie(){I=Ge({svgEl:b,labelsEl:C,canvas:t.getCanvas(),selection:t.getSelection(),edgeDraft:k.kind==="connect"?k.draft:null,editingEdgeId:c,readOnly:s||t.isCorrupt(),onCommitEdgeLabel(p,f){c=null;let g=t.getCanvas().edges.find(j=>j.id===p);g&&(g.label??"")!==f&&(t.updateEdge(p,{label:f||void 0}),z()),M()},onCancelEdgeLabel(){c=null,M()}})}function _e(){if(d)return;let p=new Map(t.getCanvas().nodes.map(f=>[f.id,f]));for(let f of u.children){let g=f,j=g.dataset.nodeId;if(!j)continue;let A=p.get(j);A&&(g.style.left=`${A.x}px`,g.style.top=`${A.y}px`,g.style.width=`${A.width}px`,g.style.height=`${A.height}px`)}ie(),G()}function M(){d||(D(),t.isCorrupt()?(L.classList.remove("is-hidden"),L.textContent=`Invalid canvas JSON: ${t.getParseError()??"Parse error"}. Editing is disabled so the file will not be overwritten.`):(L.classList.add("is-hidden"),L.textContent=""),P.classList.toggle("is-connecting",k.kind==="connect"),n.classList.toggle("is-connecting",k.kind==="connect"),$e({nodesEl:u,canvas:t.getCanvas(),selection:t.getSelection(),penHoverNodeId:l,editingNodeId:v,readOnly:s||t.isCorrupt(),markdownCache:E,previewCache:h,onCommitText(p,f){v=null;let g=t.getCanvas().nodes.find(j=>j.id===p);g&&g.type==="text"&&g.text!==f&&(t.updateNode(p,{text:f}),z()),M()},onCommitGroupLabel(p,f){v=null;let g=t.getCanvas().nodes.find(j=>j.id===p);g&&g.type==="group"&&(g.label??"")!==f&&(t.updateNode(p,{label:f||void 0}),z()),M()},onCancelEdit(){v=null,M()},onNavigate:i.navigate,onOpenUrl:i.openUrl}),ie(),G(),re())}function he(){let{width:p,height:f}=O(),g=t.getViewport();return{x:(p/2-g.x)/g.scale,y:(f/2-g.y)/g.scale}}function xe(p,f){if(s||t.isCorrupt())return;let g=F(),j=p==="text"?{id:g,type:"text",x:Math.round(f.x-130),y:Math.round(f.y-70),width:260,height:140,text:""}:{id:g,type:"group",x:Math.round(f.x-200),y:Math.round(f.y-140),width:400,height:280,label:"Group"};t.addNode(j)&&(t.setSelection({kind:"nodes",ids:[g]}),p==="text"&&(v=g),z(),M())}function ye(p){xe(p,he())}async function Fe(){if(s||t.isCorrupt())return;let p=i.pickFile?await i.pickFile():typeof window<"u"?window.prompt("Page or file path (e.g. Notes/Project.md):"):null;if(d||!p||!p.trim())return;let f=p.trim().includes(".")?p.trim():`${p.trim()}.md`,g=he(),j=F();t.addNode({id:j,type:"file",x:Math.round(g.x-140),y:Math.round(g.y-90),width:280,height:180,file:f})&&(t.setSelection({kind:"nodes",ids:[j]}),z(),M())}function Ce(){if(s||t.isCorrupt())return;let p=t.getSelection();if(p.kind==="nodes"&&p.ids.length===1){let f=t.getCanvas().nodes.find(g=>g.id===p.ids[0]);f&&(f.type==="text"||f.type==="group")&&(c=null,v=f.id,M())}else p.kind==="edge"&&(v=null,c=p.id,M())}function we(p){let f=t.getSelection();if(f.kind!=="nodes"||f.ids.length!==1)return;let g=t.getCanvas().nodes.find(j=>j.id===f.ids[0]);if(g)if(g.type==="file"&&i.navigate){let j=g.subpath?`${X(g.file)}${g.subpath}`:X(g.file);i.navigate(j,p)}else g.type==="link"&&(i.openUrl?i.openUrl(g.url):typeof window<"u"&&window.open(g.url,"_blank","noopener,noreferrer"))}function Ee(p,f,g){let j=t.getViewport(),A=J(j.scale*p,.1,4),R=(f-j.x)/j.scale,Q=(g-j.y)/j.scale;t.setViewport({x:f-R*A,y:g-Q*A,scale:A}),G()}function se(p){let{width:f,height:g}=O();Ee(p,f/2,g/2)}function U(){let{width:p,height:f}=O();t.setViewport(Oe(t.getCanvas().nodes,p,f)),M()}function ae(p){let f=t.getCanvas().nodes.find(R=>R.id===p);if(!f)return;let{width:g,height:j}=O(),A=t.getViewport().scale;t.setViewport({x:g/2-(f.x+f.width/2)*A,y:j/2-(f.y+f.height/2)*A,scale:A}),t.setSelection({kind:"nodes",ids:[p]}),M()}let Ke=He({rootEl:P,viewportEl:n,session:t,readOnly:s,clientToWorld:V,onDirty:z,renderAll:M,renderChrome:G,renderEdgesOnly:ie,syncNodeRects:_e,setGesture:p=>{k=p},getGesture:()=>k,setPenHoverNodeId:p=>{l=p},getPenHoverNodeId:()=>l,setEditingNode:p=>{v=p},setEditingEdge:p=>{c=p},closeColorMenu:()=>{m=!1},startEditSelection:Ce,openSelectedNode:we,addTextAtWorld:p=>xe("text",p),zoomAroundScreenPoint:Ee,zoomBy:se,fitToView:U}),Y=!1,$=null;function de(p){let f=n.getBoundingClientRect(),g=f.width>0&&f.height>0;if(p){g?($=null,Y=!1,ae(p)):($=p,Y=!1,M());return}if(t.getCanvas().nodes.length>0){g?(Y=!1,U()):(Y=!0,M());return}Y=!1,$=null,M()}let ke=typeof ResizeObserver<"u"?new ResizeObserver(()=>{let p=n.getBoundingClientRect();if(p.width>0&&p.height>0){if($){let f=$;$=null,ae(f);return}if(Y){Y=!1,U();return}}G()}):null;return ke?.observe(P),de(e.initialFocusNodeId),{getText:()=>t.getText(),getCanvas:()=>t.getCanvas(),isDirty:()=>t.isDirty(),markSaved:p=>t.markSaved(p),applyExternalText(p,f,g){let j=t.applyExternalText(p,f);return j.error?(f||(v=null,c=null,M()),j):(f?g?de(g):M():(v=null,c=null,de(g)),j)},addNode(p){let f=t.addNode(p);return f&&(t.setSelection({kind:"nodes",ids:[f.id]}),z(),M()),f},updateNode(p,f){let g=t.updateNode(p,f);return g&&(z(),M()),g},replaceNode(p,f){let g=t.replaceNode(p,f);return g&&(z(),M()),g},deleteSelection(){let p=t.deleteSelection();return p&&(z(),M()),p},startEdit:()=>Ce(),openSelected:(p=!1)=>we(p),centerOnNode:ae,fitToView:U,focus(){P.focus({preventScroll:!0}),m=!1},destroy(){d||(d=!0,Ke(),ke?.disconnect(),o.replaceChildren())}}}export{ge as computePinchTransform,me as createCanvasSession,fe as createPointerTracker,F as generateId,ue as mergeCanvas,Rt as mountCanvasEditor,oe as parseCanvas,pe as serializeCanvas};
