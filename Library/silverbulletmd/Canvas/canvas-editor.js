// biome-ignore-all lint: generated bundle
// biome-ignore-all format: generated bundle
// biome-ignore-all assist: generated bundle
var Pe=["1","2","3","4","5","6"],Te={1:"Red",2:"Orange",3:"Yellow",4:"Green",5:"Cyan",6:"Purple"},Ne={1:{border:"#e05252",bg:"color-mix(in srgb, #e05252 10%, var(--panel-background-color, #ffffff))",groupBg:"rgba(224, 82, 82, 0.08)",stroke:"#e05252",swatch:"#e05252"},2:{border:"#e08b3e",bg:"color-mix(in srgb, #e08b3e 10%, var(--panel-background-color, #ffffff))",groupBg:"rgba(224, 139, 62, 0.08)",stroke:"#e08b3e",swatch:"#e08b3e"},3:{border:"#d9b736",bg:"color-mix(in srgb, #d9b736 12%, var(--panel-background-color, #ffffff))",groupBg:"rgba(217, 183, 54, 0.10)",stroke:"#c9a422",swatch:"#d9b736"},4:{border:"#48a868",bg:"color-mix(in srgb, #48a868 10%, var(--panel-background-color, #ffffff))",groupBg:"rgba(72, 168, 104, 0.08)",stroke:"#48a868",swatch:"#48a868"},5:{border:"#3ca7bd",bg:"color-mix(in srgb, #3ca7bd 10%, var(--panel-background-color, #ffffff))",groupBg:"rgba(60, 167, 189, 0.08)",stroke:"#3ca7bd",swatch:"#3ca7bd"},6:{border:"#9067c6",bg:"color-mix(in srgb, #9067c6 10%, var(--panel-background-color, #ffffff))",groupBg:"rgba(144, 103, 198, 0.08)",stroke:"#9067c6",swatch:"#9067c6"}},Ue=/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;function $(e){return e?Object.hasOwn(Ne,e)?Ne[e]:Ue.test(e)?{border:e,bg:`color-mix(in srgb, ${e} 10%, var(--panel-background-color, #ffffff))`,groupBg:`color-mix(in srgb, ${e} 8%, transparent)`,stroke:e,swatch:e}:null:null}var ee="sb-canvas-styles",Ie=`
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
`;function Me(e){if(typeof document>"u")return;let o=e?.getRootNode?.();if(o&&o instanceof ShadowRoot){if(!o.getElementById(ee)){let r=document.createElement("style");r.id=ee,r.textContent=Ie,o.appendChild(r)}return}if(!document.getElementById(ee)){let r=document.createElement("style");r.id=ee,r.textContent=Ie,document.head.appendChild(r)}}function Ze(){let e=document.createElement("span");return e.className="sb-jc-toolbar-sep",e}function X(e,o,r,s,i){let t=i?.(e),a=typeof t=="string"&&t.trimStart().startsWith("<svg"),p=document.createElement("button");return p.type="button",p.className=a?"sb-jc-btn is-icon":"sb-jc-btn",p.title=r,p.setAttribute("aria-label",r),a?p.innerHTML=t:p.textContent=o,p.addEventListener("pointerdown",m=>m.stopPropagation()),p.addEventListener("click",m=>{m.stopPropagation(),s()}),p}function qe(e){let o=e.title??e.label??e.id,r=typeof e.iconSvg=="string"&&e.iconSvg.trimStart().startsWith("<svg"),s=document.createElement("button");s.type="button";let i=["sb-jc-btn"];return r&&i.push("is-icon"),e.danger&&i.push("is-danger"),s.className=i.join(" "),s.title=o,s.setAttribute("aria-label",o),r?s.innerHTML=e.iconSvg:s.textContent=e.label??e.icon??e.id,s.addEventListener("pointerdown",t=>t.stopPropagation()),s.addEventListener("click",t=>{t.stopPropagation(),Promise.resolve(e.run()).catch(console.error)}),s}function Ae(e){let{toolbarEl:o,zoomEl:r,readOnly:s,corrupt:i,hasOpenCanvas:t,getIconSvg:a,onAddText:p,onAddFile:m,onAddGroup:d,onFit:h,onZoomIn:w,onZoomOut:E,onOpenCanvas:I}=e;o.replaceChildren(),!s&&!i?(o.classList.remove("is-hidden"),o.appendChild(X("sticky-note","+ Text","Add text card",p,a)),o.appendChild(X("file-text","+ Page","Add page card",m,a)),o.appendChild(X("square-dashed","+ Group","Add group",d,a))):o.classList.add("is-hidden"),r.replaceChildren(),r.appendChild(X("zoom-in","+","Zoom in (Cmd/Ctrl+=)",w,a)),r.appendChild(X("zoom-out","\u2212","Zoom out (Cmd/Ctrl+-)",E,a));let k=document.createElement("span");if(k.className="sb-jc-zoom-sep",r.appendChild(k),r.appendChild(X("scan","Fit","Fit to view (Cmd/Ctrl+0)",h,a)),s&&t&&I){let j=document.createElement("span");j.className="sb-jc-zoom-sep",r.appendChild(j),r.appendChild(X("external-link","Open","Open canvas",I,a))}}function Je(e,o,r,s){let i=document.createElement("div");i.className="sb-jc-color-dropdown";let t=$(e),a=document.createElement("button");a.type="button",a.className="sb-jc-color-trigger",a.title="Color",a.setAttribute("aria-haspopup","menu"),a.setAttribute("aria-expanded",o?"true":"false");let p=document.createElement("span");p.className="sb-jc-color-swatch",t&&(p.style.backgroundColor=t.swatch,p.style.borderColor=t.border),a.appendChild(p);let m=document.createElement("span");if(m.className="sb-jc-color-caret",m.textContent="\u25BE",a.appendChild(m),a.addEventListener("pointerdown",d=>d.stopPropagation()),a.addEventListener("click",d=>{d.stopPropagation(),r()}),i.appendChild(a),o){let d=document.createElement("div");d.className="sb-jc-color-menu",d.setAttribute("role","menu"),d.addEventListener("pointerdown",w=>w.stopPropagation());let h=(w,E,I,k)=>{let j=document.createElement("button");j.type="button",j.className=e===w?"sb-jc-color-option is-active":"sb-jc-color-option",j.setAttribute("role","menuitem");let x=document.createElement("span");x.className="sb-jc-color-swatch",I&&(x.style.backgroundColor=I),k&&(x.style.borderColor=k),j.appendChild(x);let n=document.createElement("span");return n.textContent=E,j.appendChild(n),j.addEventListener("click",l=>{l.stopPropagation(),s(w)}),j};d.appendChild(h(void 0,"Default"));for(let w of Pe){let E=$(w);E&&d.appendChild(h(w,Te[w]??`Color ${w}`,E.swatch,E.border))}i.appendChild(d)}return i}function Le(e){let{popoverEl:o,canvas:r,selection:s,viewport:i,viewWidth:t,viewHeight:a,readOnly:p,corrupt:m,colorMenuOpen:d,edgeMetrics:h,actions:w,onToggleColorMenu:E,onSetColor:I}=e;if(p||m||s.kind==="none"){o.classList.add("is-hidden"),o.replaceChildren();return}let k=t/2,j=60,x=84,n;if(s.kind==="nodes"&&s.ids.length===1){let S=r.nodes.find(L=>L.id===s.ids[0]);if(!S){o.classList.add("is-hidden");return}k=(S.x+S.width/2)*i.scale+i.x;let P=S.type==="group"?Math.max(44,34*i.scale+12):12;j=S.y*i.scale+i.y-P,x=(S.y+S.height)*i.scale+i.y+12,n=S.color}else if(s.kind==="edge"){let S=h.get(s.id);if(!S){o.classList.add("is-hidden");return}k=S.labelX*i.scale+i.x,j=S.labelY*i.scale+i.y-16,x=S.labelY*i.scale+i.y+20,n=S.edge.color}else{o.classList.add("is-hidden");return}o.classList.remove("is-hidden"),o.replaceChildren(),o.appendChild(Je(n,d,E,I)),w.length>0&&o.appendChild(Ze());for(let S of w)o.appendChild(qe(S));let l=o.getBoundingClientRect(),c=l.width||280,u=l.height||44,v=8,C=Math.max(v,Math.min(t-c-v,k-c/2)),y=j-u;y<v&&(y=x),y=Math.max(v,Math.min(a-u-v,y)),o.style.left=`${Math.round(C)}px`,o.style.top=`${Math.round(y)}px`}function Qe(e,o){if(e.type==="group"&&o.width*o.height<=e.width*e.height)return!1;let r=e.x+e.width/2,s=e.y+e.height/2;return r>=o.x&&r<=o.x+o.width&&s>=o.y&&s<=o.y+o.height}function De(e,o){return o.filter(r=>r.id!==e.id&&Qe(r,e))}function B(e,o){switch(o){case"top":return{x:e.x+e.width/2,y:e.y};case"right":return{x:e.x+e.width,y:e.y+e.height/2};case"bottom":return{x:e.x+e.width/2,y:e.y+e.height};case"left":return{x:e.x,y:e.y+e.height/2}}}function q(e,o){let r=o.x+o.width/2-(e.x+e.width/2),s=o.y+o.height/2-(e.y+e.height/2);return Math.abs(r)>=Math.abs(s)?r>=0?{fromSide:"right",toSide:"left"}:{fromSide:"left",toSide:"right"}:s>=0?{fromSide:"bottom",toSide:"top"}:{fromSide:"top",toSide:"bottom"}}function ze(e){switch(e){case"top":return{x:0,y:-1};case"right":return{x:1,y:0};case"bottom":return{x:0,y:1};case"left":return{x:-1,y:0}}}function de(e,o,r,s){let i=Math.hypot(r.x-e.x,r.y-e.y),t=Math.max(40,Math.min(200,i*.4)),a=ze(o),p=ze(s),m=e.x+a.x*t,d=e.y+a.y*t,h=r.x+p.x*t,w=r.y+p.y*t,E=`M ${e.x} ${e.y} C ${m} ${d}, ${h} ${w}, ${r.x} ${r.y}`,I=.125*e.x+.375*m+.375*h+.125*r.x,k=.125*e.y+.375*d+.375*w+.125*r.y;return{d:E,labelX:I,labelY:k}}function Oe(e,o,r,s=40){if(e.length===0)return{x:0,y:0,scale:1};let i=Number.POSITIVE_INFINITY,t=Number.POSITIVE_INFINITY,a=Number.NEGATIVE_INFINITY,p=Number.NEGATIVE_INFINITY;for(let n of e)n.x<i&&(i=n.x),n.y<t&&(t=n.y),n.x+n.width>a&&(a=n.x+n.width),n.y+n.height>p&&(p=n.y+n.height);let m=Math.max(1,a-i),d=Math.max(1,p-t),h=Math.max(1,o-s*2),w=Math.max(1,r-s*2),E=Math.min(1,h/m,w/d),I=(i+a)/2,k=(t+p)/2,j=o/2-I*E,x=r/2-k*E;return{x:j,y:x,scale:E}}var et=["top","right","bottom","left"];function Ye(e,o,r,s=18){let i=[];for(let t=o.length-1;t>=0;t--){let a=o[t];a.id!==r&&a.type!=="group"&&i.push(a)}for(let t=o.length-1;t>=0;t--){let a=o[t];a.id!==r&&a.type==="group"&&i.push(a)}for(let t of i){let a,p=s;for(let m of et){let d=B(t,m),h=Math.hypot(e.x-d.x,e.y-d.y);h<=p&&(p=h,a=m)}if(a)return{nodeId:t.id,anchorSide:a};if(e.x>=t.x&&e.x<=t.x+t.width&&e.y>=t.y&&e.y<=t.y+t.height)return{nodeId:t.id}}return{}}function _(){let e=new Uint8Array(8);if(typeof globalThis.crypto?.getRandomValues=="function")globalThis.crypto.getRandomValues(e);else for(let r=0;r<e.length;r++)e[r]=Math.floor(Math.random()*256);let o="";for(let r of e)o+=r.toString(16).padStart(2,"0");return o}function ne(){return{nodes:[],edges:[]}}function tt(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function oe(e){if(e.trim()==="")return{ok:!0,canvas:ne()};let o;try{o=JSON.parse(e)}catch(s){return{ok:!1,error:s instanceof Error?s.message:String(s)}}return tt(o)?o.nodes!==void 0&&!Array.isArray(o.nodes)?{ok:!1,error:"Canvas 'nodes' must be an array"}:o.edges!==void 0&&!Array.isArray(o.edges)?{ok:!1,error:"Canvas 'edges' must be an array"}:{ok:!0,canvas:{...o,nodes:o.nodes??[],edges:o.edges??[]}}:{ok:!1,error:"Canvas JSON must be an object"}}function te(e){let o=Math.round(e);return o===0?0:o}function le(e){let o={...e,nodes:e.nodes.map(r=>({...r,x:te(r.x),y:te(r.y),width:te(r.width),height:te(r.height)})),edges:e.edges.map(r=>({...r}))};return`${JSON.stringify(o,null,2)}
`}function W(e,o){if(Object.is(e,o))return!0;if(typeof e!=typeof o||e===null||o===null)return!1;if(Array.isArray(e)||Array.isArray(o)){if(!Array.isArray(e)||!Array.isArray(o)||e.length!==o.length)return!1;for(let r=0;r<e.length;r++)if(!W(e[r],o[r]))return!1;return!0}if(typeof e=="object"&&typeof o=="object"){let r=e,s=o,i=Object.keys(r),t=Object.keys(s);if(i.length!==t.length)return!1;for(let a of i)if(!Object.hasOwn(s,a)||!W(r[a],s[a]))return!1;return!0}return!1}function ce(e,o,r,s){let i=new Set([...Object.keys(e),...Object.keys(o),...Object.keys(r)]),t={};for(let a of i){if(s?.has(a))continue;let p=Object.hasOwn(e,a),m=Object.hasOwn(o,a),d=Object.hasOwn(r,a),h=m!==p||m&&!W(o[a],e[a]),w=d!==p||d&&!W(r[a],e[a]);h?m&&(t[a]=structuredClone(o[a])):w?d&&(t[a]=structuredClone(r[a])):p&&(t[a]=structuredClone(e[a]))}return t}function Re(e,o,r){let s=new Map;for(let d of e)s.set(d.id,d);let i=new Map;for(let d of o)i.set(d.id,d);let t=new Map;for(let d of r)t.set(d.id,d);let a=[],p=new Set;for(let d of o)p.has(d.id)||(p.add(d.id),a.push(d.id));for(let d of r)p.has(d.id)||(p.add(d.id),a.push(d.id));let m=[];for(let d of a){let h=s.get(d),w=i.get(d),E=t.get(d);h!==void 0?w!==void 0&&E!==void 0?m.push(ce(h,w,E)):w!==void 0?W(w,h)||m.push(structuredClone(w)):E!==void 0&&(W(E,h)||m.push(structuredClone(E))):w!==void 0&&E!==void 0?m.push(ce({},w,E)):w!==void 0?m.push(structuredClone(w)):E!==void 0&&m.push(structuredClone(E))}return m}var nt=new Set(["nodes","edges"]);function pe(e,o,r){let s=ce(e,o,r,nt),i=Re(e.nodes,o.nodes,r.nodes),t=new Set(i.map(p=>p.id)),a=Re(e.edges,o.edges,r.edges).filter(p=>t.has(p.fromNode)&&t.has(p.toNode));return{...s,nodes:i,edges:a}}function J(e,o,r){return Math.max(o,Math.min(r,e))}function ue(e,o,r,s,i,t=.1,a=4){let p=Math.hypot(r.x-o.x,r.y-o.y),m=Math.hypot(i.x-s.x,i.y-s.y),d=(o.x+r.x)/2,h=(o.y+r.y)/2,w=(s.x+i.x)/2,E=(s.y+i.y)/2,I=p>0?m/p:1,k=J(e.scale*I,t,a),j=(d-e.x)/e.scale,x=(h-e.y)/e.scale;return{x:w-j*k,y:E-x*k,scale:k}}function ge(){let e=new Map,o=new Map,r=new Map;function s(i){return i==="touch"?e:i==="pen"?o:r}return{down(i,t,a,p){s(t).set(i,{pointerId:i,pointerType:t,x:a,y:p,prevX:a,prevY:p})},move(i,t,a){let p=e.get(i)??o.get(i)??r.get(i);p&&(p.prevX=p.x,p.prevY=p.y,p.x=t,p.y=a)},up(i){e.delete(i),o.delete(i),r.delete(i)},clear(){e.clear(),o.clear(),r.clear()},commitPinchStep(){for(let i of e.values())i.prevX=i.x,i.prevY=i.y},isPinching(){return e.size>=2&&o.size===0},getPinchPair(){if(e.size<2||o.size>0)return null;let i=e.values(),t=i.next().value,a=i.next().value;return!t||!a?null:[t,a]},hasActivePen(){return o.size>0},touchCount(){return e.size}}}function Xe(e){let{rootEl:o,viewportEl:r,session:s,readOnly:i}=e,t=ge(),a=null;function p(){return!i&&!s.isCorrupt()}function m(n,l,c){let u=Date.now();return a&&a.key===n&&u-a.time<350&&Math.hypot(l-a.x,c-a.y)<24?(a=null,!0):(a={time:u,key:n,x:l,y:c},!1)}function d(n,l,c){let u=e.clientToWorld(n,l),v=s.getViewport().scale||1;return Ye(u,s.getCanvas().nodes,c,18/v)}function h(n){let l=s.getViewport();e.setGesture({kind:"pan",pointerId:n.pointerId,startX:n.clientX,startY:n.clientY,origVpX:l.x,origVpY:l.y})}function w(n){if(n.pointerType==="mouse"&&n.button!==0&&n.button!==1)return;let l=n.target;if(l?.closest(".sb-jc-textarea")||l?.closest(".sb-jc-group-label-input")||l?.closest(".sb-jc-edge-label-input")||l?.closest(".sb-jc-node-body a"))return;if(o.focus({preventScroll:!0}),e.closeColorMenu(),t.down(n.pointerId,n.pointerType,n.clientX,n.clientY),t.isPinching()){t.commitPinchStep(),e.setGesture({kind:"pinch"});try{r.setPointerCapture(n.pointerId)}catch{}e.renderAll();return}if(n.pointerType==="touch"&&t.hasActivePen())return;try{r.setPointerCapture(n.pointerId)}catch{}if(n.pointerType==="mouse"&&n.button===1){h(n),e.renderAll();return}let c=l?.closest("[data-anchor-side]");if(p()&&c?.dataset.nodeId&&c.dataset.anchorSide){let y=e.clientToWorld(n.clientX,n.clientY);e.setGesture({kind:"connect",pointerId:n.pointerId,draft:{fromNodeId:c.dataset.nodeId,fromSide:c.dataset.anchorSide,cursorX:y.x,cursorY:y.y}}),e.renderAll();return}let u=l?.closest("[data-resize-handle]");if(p()&&u?.dataset.nodeId){let y=s.getCanvas().nodes.find(S=>S.id===u.dataset.nodeId);if(y){s.setSelection({kind:"nodes",ids:[y.id]}),e.setGesture({kind:"resize",pointerId:n.pointerId,nodeId:y.id,startClientX:n.clientX,startClientY:n.clientY,origX:y.x,origY:y.y,origW:y.width,origH:y.height,minW:y.type==="group"?160:120,minH:y.type==="group"?100:60,snapshotTaken:!1}),e.renderAll();return}}let v=l?.closest("[data-edge-id]");if(v?.dataset.edgeId){let y=v.dataset.edgeId;s.setSelection({kind:"edge",id:y}),e.setEditingNode(null),p()&&m(`edge:${y}`,n.clientX,n.clientY)&&(n.preventDefault(),e.setEditingEdge(y)),e.setGesture({kind:"none"}),e.renderAll();return}let C=l?.closest("[data-node-id]");if(C?.dataset.nodeId){let y=C.dataset.nodeId,S=s.getCanvas().nodes.find(P=>P.id===y);if(S){if(s.setSelection({kind:"nodes",ids:[y]}),e.setEditingEdge(null),m(`node:${y}`,n.clientX,n.clientY)){if(p()&&(S.type==="text"||S.type==="group")){n.preventDefault(),e.setEditingNode(y),e.setGesture({kind:"none"}),e.renderAll();return}if(S.type==="file"||S.type==="link"){n.preventDefault(),e.setGesture({kind:"none"}),e.openSelectedNode(n.metaKey||n.ctrlKey);return}}if(p()){let P=[S];S.type==="group"&&P.push(...De(S,s.getCanvas().nodes)),e.setGesture({kind:"drag-nodes",pointerId:n.pointerId,startClientX:n.clientX,startClientY:n.clientY,snapshotTaken:!1,entries:P.map(L=>({id:L.id,origX:L.x,origY:L.y}))})}else h(n);e.renderAll();return}}if(p()&&m("bg",n.clientX,n.clientY)){n.preventDefault(),e.setGesture({kind:"none"}),e.addTextAtWorld(e.clientToWorld(n.clientX,n.clientY));return}s.setSelection({kind:"none"}),e.setEditingNode(null),e.setEditingEdge(null),h(n),e.renderAll()}function E(n){if(n.pointerType==="pen"&&n.buttons===0){let u=d(n.clientX,n.clientY).nodeId??null;u!==e.getPenHoverNodeId()&&(e.setPenHoverNodeId(u),e.renderAll());return}t.move(n.pointerId,n.clientX,n.clientY);let l=e.getGesture();if(l.kind==="pinch"){let c=t.getPinchPair();if(!c)return;let[u,v]=c,C=r.getBoundingClientRect(),y=ue(s.getViewport(),{x:u.prevX-C.left,y:u.prevY-C.top},{x:v.prevX-C.left,y:v.prevY-C.top},{x:u.x-C.left,y:u.y-C.top},{x:v.x-C.left,y:v.y-C.top});t.commitPinchStep(),s.setViewport(y),e.renderChrome();return}if(l.kind==="pan"&&l.pointerId===n.pointerId){let c=s.getViewport();s.setViewport({x:l.origVpX+(n.clientX-l.startX),y:l.origVpY+(n.clientY-l.startY),scale:c.scale}),e.renderChrome();return}if(l.kind==="drag-nodes"&&l.pointerId===n.pointerId){let c=n.clientX-l.startClientX,u=n.clientY-l.startClientY;if(!l.snapshotTaken&&Math.hypot(c,u)<3)return;l.snapshotTaken||(s.pushSnapshot(),l.snapshotTaken=!0);let v=s.getViewport().scale,C=c/v,y=u/v;s.moveNodes(l.entries.map(S=>({id:S.id,x:Math.round(S.origX+C),y:Math.round(S.origY+y)})),!1),e.renderAll();return}if(l.kind==="resize"&&l.pointerId===n.pointerId){let c=n.clientX-l.startClientX,u=n.clientY-l.startClientY;if(!l.snapshotTaken&&Math.hypot(c,u)<3)return;l.snapshotTaken||(s.pushSnapshot(),l.snapshotTaken=!0);let v=s.getViewport().scale;s.resizeNode(l.nodeId,{x:l.origX,y:l.origY,width:Math.max(l.minW,Math.round(l.origW+c/v)),height:Math.max(l.minH,Math.round(l.origH+u/v))},!1),e.renderAll();return}if(l.kind==="connect"&&l.pointerId===n.pointerId){let c=e.clientToWorld(n.clientX,n.clientY),u=d(n.clientX,n.clientY,l.draft.fromNodeId);l.draft.cursorX=c.x,l.draft.cursorY=c.y,u.nodeId&&u.nodeId!==l.draft.fromNodeId?(l.draft.targetNodeId=u.nodeId,l.draft.targetSide=u.anchorSide):(l.draft.targetNodeId=void 0,l.draft.targetSide=void 0),e.renderEdgesOnly()}}function I(n){t.up(n.pointerId);try{r.hasPointerCapture(n.pointerId)&&r.releasePointerCapture(n.pointerId)}catch{}let l=e.getGesture();if(l.kind==="pinch"){t.isPinching()||e.setGesture({kind:"none"}),e.renderChrome();return}if((l.kind==="drag-nodes"||l.kind==="resize")&&l.pointerId===n.pointerId){let c=l.snapshotTaken;e.setGesture({kind:"none"}),c&&e.onDirty(),e.renderAll();return}if(l.kind==="connect"&&l.pointerId===n.pointerId){let c=l.draft;e.setGesture({kind:"none"});let u=d(n.clientX,n.clientY,c.fromNodeId),v=u.nodeId??c.targetNodeId;if(v&&v!==c.fromNodeId){let C=s.getCanvas().nodes,y=C.find(P=>P.id===c.fromNodeId),S=C.find(P=>P.id===v);if(y&&S){let P=u.anchorSide??c.targetSide??q(y,S).toSide,L={id:_(),fromNode:c.fromNodeId,fromSide:c.fromSide,toNode:v,toSide:P,toEnd:"arrow"};s.addEdge(L)&&(s.setSelection({kind:"edge",id:L.id}),e.onDirty())}}e.renderAll();return}l.kind==="pan"&&l.pointerId===n.pointerId&&(e.setGesture({kind:"none"}),e.renderChrome())}function k(n){n.pointerType==="pen"&&e.getPenHoverNodeId()!==null&&(e.setPenHoverNodeId(null),e.renderAll())}function j(n){if(n.target?.closest(".sb-jc-textarea"))return;n.preventDefault();let c=r.getBoundingClientRect(),u=n.clientX-c.left,v=n.clientY-c.top;if(n.ctrlKey||n.metaKey)e.zoomAroundScreenPoint(Math.exp(-n.deltaY*.01),u,v);else if(n.deltaMode!==0)e.zoomAroundScreenPoint(n.deltaY<0?1.12:1/1.12,u,v);else{let C=s.getViewport();s.setViewport({x:C.x-n.deltaX,y:C.y-n.deltaY,scale:C.scale}),e.renderChrome()}}function x(n){let l=document.activeElement;if(l&&(l.tagName==="TEXTAREA"||l.tagName==="INPUT"))return;let c=n.metaKey||n.ctrlKey,u=n.key.toLowerCase();if(c&&u==="z"){n.preventDefault(),(n.shiftKey?s.redo():s.undo())&&(e.onDirty(),e.renderAll());return}if(c&&u==="y"){n.preventDefault(),s.redo()&&(e.onDirty(),e.renderAll());return}if(c&&n.key==="0"){n.preventDefault(),e.fitToView();return}if(c&&(n.key==="="||n.key==="+")){n.preventDefault(),e.zoomBy(1.2);return}if(c&&n.key==="-"){n.preventDefault(),e.zoomBy(1/1.2);return}if(n.key==="Delete"||n.key==="Backspace"){s.deleteSelection()&&(n.preventDefault(),e.onDirty(),e.renderAll());return}if(n.key==="Enter"){s.getSelection().kind!=="none"&&(n.preventDefault(),e.startEditSelection());return}n.key==="Escape"&&(n.preventDefault(),e.setEditingNode(null),e.setEditingEdge(null),s.setSelection({kind:"none"}),e.renderAll())}return r.addEventListener("pointerdown",w),r.addEventListener("pointermove",E),r.addEventListener("pointerup",I),r.addEventListener("pointercancel",I),r.addEventListener("pointerleave",k),r.addEventListener("wheel",j,{passive:!1}),o.addEventListener("keydown",x),()=>{t.clear(),r.removeEventListener("pointerdown",w),r.removeEventListener("pointermove",E),r.removeEventListener("pointerup",I),r.removeEventListener("pointercancel",I),r.removeEventListener("pointerleave",k),r.removeEventListener("wheel",j),o.removeEventListener("keydown",x)}}var ot="http://www.w3.org/2000/svg",rt=["top","right","bottom","left"];function H(e){return e.endsWith(".md")?e.slice(0,-3):e}function F(e){return document.createElementNS(ot,e)}function it(e){return`sb-jc-arrow-${e.replace(/[^a-zA-Z0-9_-]/g,"_")}`}function He(e,o,r){let s=it(r);if(o.has(s))return s;o.add(s);let i=F("marker");i.setAttribute("id",s),i.setAttribute("viewBox","0 0 10 10"),i.setAttribute("refX","8"),i.setAttribute("refY","5"),i.setAttribute("markerWidth","6"),i.setAttribute("markerHeight","6"),i.setAttribute("orient","auto-start-reverse");let t=F("path");return t.setAttribute("d","M 1 1.5 L 9 5 L 1 8.5 z"),t.setAttribute("fill",r),i.appendChild(t),e.appendChild(i),s}function Ve(e,o,r){e.addEventListener("pointerdown",t=>t.stopPropagation());let s=!1,i=()=>{s||(s=!0,o(e.value.trim()))};e.addEventListener("keydown",t=>{t.stopPropagation(),t.key==="Enter"?(t.preventDefault(),i()):t.key==="Escape"&&(t.preventDefault(),s=!0,r())}),e.addEventListener("blur",i),queueMicrotask(()=>{e.isConnected&&(e.focus(),e.select())})}function st(e){switch(e){case"top":return"bottom";case"right":return"left";case"bottom":return"top";case"left":return"right"}}function Ge(e){let{svgEl:o,labelsEl:r,canvas:s,selection:i,edgeDraft:t,editingEdgeId:a,readOnly:p,onCommitEdgeLabel:m,onCancelEdgeLabel:d}=e,h=new Map;for(let k of s.nodes)h.set(k.id,k);o.replaceChildren(),r.replaceChildren();let w=F("defs"),E=new Set;o.appendChild(w);let I=new Map;for(let k of s.edges){let j=h.get(k.fromNode),x=h.get(k.toNode);if(!j||!x)continue;let n=q(j,x),l=k.fromSide??n.fromSide,c=k.toSide??n.toSide,u=B(j,l),v=B(x,c),{d:C,labelX:y,labelY:S}=de(u,l,v,c);I.set(k.id,{edge:k,d:C,labelX:y,labelY:S});let P=i.kind==="edge"&&i.id===k.id,L=$(k.color),O=P?"var(--jc-accent)":L?.stroke??"var(--jc-edge-stroke)",Y=He(w,E,O),V=F("path");V.setAttribute("class","sb-jc-edge-hit"),V.setAttribute("d",C),V.dataset.edgeId=k.id,o.appendChild(V);let M=F("path");if(M.setAttribute("class",P?"sb-jc-edge-path is-selected":"sb-jc-edge-path"),M.setAttribute("d",C),L&&!P&&(M.style.stroke=L.stroke),k.toEnd!=="none"&&M.setAttribute("marker-end",`url(#${Y})`),k.fromEnd==="arrow"&&M.setAttribute("marker-start",`url(#${Y})`),o.appendChild(M),a===k.id&&!p){let A=document.createElement("input");A.type="text",A.className="sb-jc-edge-label-input",A.value=k.label??"",A.placeholder="Edge label",A.style.left=`${y}px`,A.style.top=`${S}px`,r.appendChild(A),Ve(A,re=>m(k.id,re),d)}else if(k.label){let A=document.createElement("div");A.className=P?"sb-jc-edge-label is-selected":"sb-jc-edge-label",A.dataset.edgeId=k.id,A.textContent=k.label,A.style.left=`${y}px`,A.style.top=`${S}px`,r.appendChild(A)}}if(t){let k=h.get(t.fromNodeId);if(k){let j=B(k,t.fromSide),x={x:t.cursorX,y:t.cursorY},n=st(t.fromSide);if(t.targetNodeId&&t.targetNodeId!==k.id){let v=h.get(t.targetNodeId);v&&(n=t.targetSide??q(k,v).toSide,x=B(v,n))}let{d:l}=de(j,t.fromSide,x,n),c=He(w,E,"#2563eb"),u=F("path");u.setAttribute("class","sb-jc-edge-preview"),u.setAttribute("d",l),u.setAttribute("marker-end",`url(#${c})`),o.appendChild(u)}}return I}function $e(e){let{nodesEl:o,canvas:r,selection:s,penHoverNodeId:i,editingNodeId:t,readOnly:a,markdownCache:p,previewCache:m,onCommitText:d,onCommitGroupLabel:h,onCancelEdit:w,onNavigate:E,onOpenUrl:I}=e;o.replaceChildren();let k=new Set(s.kind==="nodes"?s.ids:[]),j=[...r.nodes.filter(x=>x.type==="group"),...r.nodes.filter(x=>x.type!=="group")];for(let x of j){let n=document.createElement("div"),l=["sb-jc-node"];x.type==="group"&&l.push("is-group"),k.has(x.id)&&l.push("is-selected"),i===x.id&&l.push("is-pen-hover"),a&&l.push("is-readonly"),n.className=l.join(" "),n.dataset.nodeId=x.id,n.dataset.nodeType=x.type,n.style.left=`${x.x}px`,n.style.top=`${x.y}px`,n.style.width=`${x.width}px`,n.style.height=`${x.height}px`;let c=$(x.color);if(c&&(n.style.setProperty("--jc-node-border",c.border),n.style.setProperty("--jc-node-bg",c.bg),n.style.setProperty("--jc-node-group-bg",c.groupBg)),x.type==="group")at(n,x,t===x.id&&!a,h,w);else if(x.type==="text")dt(n,x,t===x.id&&!a,p,d,E);else if(x.type==="file")ct(n,x,m,p,E);else if(x.type==="link")lt(n,x,I);else{let u=document.createElement("div");u.className="sb-jc-node-body",u.textContent=`[${x.type}]`,n.appendChild(u)}if(!a){for(let v of rt){let C=document.createElement("div");C.className="sb-jc-anchor",C.title="Drag to connect",C.dataset.anchorSide=v,C.dataset.nodeId=x.id,n.appendChild(C)}let u=document.createElement("div");u.className="sb-jc-resize-handle",u.dataset.resizeHandle="se",u.dataset.nodeId=x.id,n.appendChild(u)}o.appendChild(n)}}function at(e,o,r,s,i){if(r){let t=document.createElement("input");t.type="text",t.className="sb-jc-group-label-input",t.value=o.label??"",t.placeholder="Group label",e.appendChild(t),Ve(t,a=>s(o.id,a),i)}else{let t=document.createElement("div");t.className="sb-jc-group-label",t.dataset.groupLabel="true",t.dataset.nodeId=o.id,t.textContent=o.label||"Group",e.appendChild(t)}}function Be(e,o,r,s){let i=r.get(o);i!==void 0?(e.innerHTML=i,e.addEventListener("pointerdown",t=>{t.target?.closest("a")&&t.stopPropagation()}),e.addEventListener("click",t=>{let a=t.target?.closest("a");if(!a||!s)return;let p=a.getAttribute("data-href"),m=a.getAttribute("href");if(p)t.preventDefault(),t.stopPropagation(),s(p,t.metaKey||t.ctrlKey);else if(m&&!/^https?:\/\//i.test(m)){t.preventDefault(),t.stopPropagation();let d=m.replace(/^\/+/,"");try{d=decodeURIComponent(d)}catch{}s(H(d),t.metaKey||t.ctrlKey)}})):(e.style.whiteSpace="pre-wrap",e.textContent=o)}function dt(e,o,r,s,i,t){if(r){let p=document.createElement("textarea");p.className="sb-jc-textarea",p.value=o.text,p.addEventListener("pointerdown",w=>w.stopPropagation());let m=!1,d=()=>{m||(m=!0,i(o.id,p.value))};p.addEventListener("keydown",w=>{w.stopPropagation(),(w.key==="Escape"||(w.metaKey||w.ctrlKey)&&w.key==="Enter")&&(w.preventDefault(),d())}),p.addEventListener("blur",d),e.appendChild(p);let h=()=>{if(!p.isConnected)return;p.focus();let w=p.value.length;p.setSelectionRange(w,w)};typeof requestAnimationFrame=="function"?requestAnimationFrame(h):queueMicrotask(h);return}let a=document.createElement("div");a.className="sb-jc-node-body",Be(a,o.text,s,t),e.appendChild(a)}function ct(e,o,r,s,i){let t=document.createElement("div");t.className="sb-jc-node-header";let a=document.createElement("span");if(a.className="sb-jc-node-title",a.textContent=H(o.file),a.title=o.file,t.appendChild(a),i){let d=document.createElement("button");d.type="button",d.className="sb-jc-node-action-btn",d.textContent="Open",d.addEventListener("pointerdown",h=>h.stopPropagation()),d.addEventListener("click",h=>{h.stopPropagation();let w=o.subpath?`${H(o.file)}${o.subpath}`:H(o.file);i(w,h.metaKey||h.ctrlKey)}),t.appendChild(d)}e.appendChild(t);let p=document.createElement("div");p.className="sb-jc-node-body sb-jc-file-preview";let m=r.get(o.file)??"";o.file.endsWith(".md")&&m?Be(p,m,s,i):(p.style.whiteSpace="pre-wrap",p.textContent=m),e.appendChild(p)}function lt(e,o,r){let s=document.createElement("div");s.className="sb-jc-node-header";let i=document.createElement("span");i.className="sb-jc-node-title";try{i.textContent=new URL(o.url).hostname}catch{i.textContent=o.url}i.title=o.url,s.appendChild(i);let t=document.createElement("button");t.type="button",t.className="sb-jc-node-action-btn",t.textContent="Open",t.addEventListener("pointerdown",p=>p.stopPropagation()),t.addEventListener("click",p=>{p.stopPropagation(),r?r(o.url):typeof window<"u"&&window.open(o.url,"_blank","noopener,noreferrer")}),s.appendChild(t),e.appendChild(s);let a=document.createElement("div");a.className="sb-jc-node-body sb-jc-link-url",a.textContent=o.url,e.appendChild(a)}var pt=100;function me(e,o={}){let r=o.readOnly??!1,s=o.maxHistory??pt,i=oe(e),t=!i.ok,a=i.ok?void 0:i.error,p=i.ok?"":e,m=i.ok?structuredClone(i.canvas):ne(),d=structuredClone(m),h=!1,w={x:0,y:0,scale:1},E={kind:"none"},I=[],k=[];function j(){return!r&&!t}function x(){j()&&(I.push(structuredClone(d)),I.length>s&&I.shift(),k=[])}function n(){if(E.kind==="nodes"){let c=new Set(d.nodes.map(v=>v.id)),u=E.ids.filter(v=>c.has(v));E=u.length>0?{kind:"nodes",ids:u}:{kind:"none"}}else if(E.kind==="edge"){let c=E.id;d.edges.some(u=>u.id===c)||(E={kind:"none"})}}function l(c){t=!1,a=void 0,p="",m=structuredClone(c),d=structuredClone(c),h=!1,I=[],k=[],E={kind:"none"}}return{getCanvas:()=>d,getText:()=>t?p:le(d),isDirty:()=>h,isCorrupt:()=>t,getParseError:()=>a,getViewport:()=>({...w}),setViewport(c){w={x:c.x,y:c.y,scale:J(c.scale,.1,4)}},getSelection:()=>E,setSelection(c){E=c},pushSnapshot:x,replaceDocument(c){return r?!1:(t?(t=!1,a=void 0,p=""):x(),d=structuredClone(c),h=!0,n(),!0)},addNode(c){if(!j())return null;x();let u=structuredClone(c);return d.nodes.push(u),h=!0,u},updateNode(c,u,v=!0){if(!j())return!1;let C=d.nodes.findIndex(S=>S.id===c);if(C===-1)return!1;v&&x();let y={...d.nodes[C],...u};for(let[S,P]of Object.entries(u))P===void 0&&delete y[S];return d.nodes[C]=y,h=!0,!0},replaceNode(c,u,v=!0){if(!j())return!1;let C=d.nodes.findIndex(y=>y.id===c);return C===-1?!1:(v&&x(),d.nodes[C]=structuredClone(u),h=!0,!0)},moveNodes(c,u=!0){if(!j()||c.length===0)return!1;let v=new Map(c.map(y=>[y.id,y]));if(!d.nodes.some(y=>{let S=v.get(y.id);return S&&(y.x!==S.x||y.y!==S.y)}))return!1;u&&x();for(let y of d.nodes){let S=v.get(y.id);S&&(y.x=S.x,y.y=S.y)}return h=!0,!0},resizeNode(c,u,v=!0){if(!j())return!1;let C=d.nodes.find(y=>y.id===c);return C?(v&&x(),C.x=u.x,C.y=u.y,C.width=u.width,C.height=u.height,h=!0,!0):!1},addEdge(c){if(!j()||c.fromNode===c.toNode)return null;let u=d.nodes.some(y=>y.id===c.fromNode),v=d.nodes.some(y=>y.id===c.toNode);if(!u||!v)return null;x();let C=structuredClone(c);return d.edges.push(C),h=!0,C},updateEdge(c,u,v=!0){if(!j())return!1;let C=d.edges.findIndex(S=>S.id===c);if(C===-1)return!1;v&&x();let y={...d.edges[C],...u};for(let[S,P]of Object.entries(u))P===void 0&&delete y[S];return d.edges[C]=y,h=!0,!0},deleteNodes(c){if(!j()||c.length===0)return!1;let u=new Set(c);return d.nodes.some(v=>u.has(v.id))?(x(),d.nodes=d.nodes.filter(v=>!u.has(v.id)),d.edges=d.edges.filter(v=>!u.has(v.fromNode)&&!u.has(v.toNode)),h=!0,n(),!0):!1},deleteEdge(c){return!j()||!d.edges.some(u=>u.id===c)?!1:(x(),d.edges=d.edges.filter(u=>u.id!==c),h=!0,n(),!0)},deleteSelection(){return!j()||E.kind==="none"?!1:E.kind==="nodes"?this.deleteNodes(E.ids):this.deleteEdge(E.id)},canUndo:()=>j()&&I.length>0,canRedo:()=>j()&&k.length>0,undo(){if(!j()||I.length===0)return!1;let c=I.pop();return c?(k.push(structuredClone(d)),d=c,h=!0,n(),!0):!1},redo(){if(!j()||k.length===0)return!1;let c=k.pop();return c?(I.push(structuredClone(d)),d=c,h=!0,n(),!0):!1},markSaved(c){t||(m=structuredClone(c??d),h=!1)},applyExternalText(c,u){let v=oe(c);if(!v.ok)return u||(l(ne()),t=!0,a=v.error,p=c),{merged:!1,error:v.error};let C=structuredClone(v.canvas);return!u||t?(l(C),{merged:!1}):h?(d=structuredClone(pe(m,d,C)),m=structuredClone(C),n(),{merged:!0}):(d=structuredClone(C),m=structuredClone(C),n(),{merged:!1})}}}function Ot(e){let{container:o,initialText:r,readOnly:s=!1,callbacks:i={}}=e;Me(o);let t=me(r,{readOnly:s}),a=!1,p=null,m=null,d=null,h=!1,w="",E={kind:"none"},I=new Map,k=new Map,j=new Set,x=new Map,n=new Set;o.replaceChildren();let l=document.createElement("div");l.className="sb-jc-root",l.tabIndex=0;let c=document.createElement("div");c.className="sb-jc-viewport";let u=document.createElement("div");u.className="sb-jc-world";let v=document.createElement("div");v.className="sb-jc-nodes";let C=document.createElementNS("http://www.w3.org/2000/svg","svg");C.setAttribute("class","sb-jc-edges-svg");let y=document.createElement("div");y.className="sb-jc-edge-labels",u.appendChild(v),u.appendChild(C),u.appendChild(y),c.appendChild(u);let S=document.createElement("div");S.className="sb-jc-toolbar";let P=document.createElement("div");P.className="sb-jc-zoom-controls";let L=document.createElement("div");L.className="sb-jc-popover is-hidden";let O=document.createElement("div");O.className="sb-jc-error-banner is-hidden",l.appendChild(c),l.appendChild(S),l.appendChild(P),l.appendChild(L),l.appendChild(O),o.appendChild(l);function Y(){let g=c.getBoundingClientRect();return{width:g.width||800,height:g.height||600}}function V(g,b){let f=c.getBoundingClientRect(),N=t.getViewport();return{x:(g-f.left-N.x)/N.scale,y:(b-f.top-N.y)/N.scale}}function M(){i.onDirty?.()}function A(){let g=t.getViewport();u.style.transform=`translate(${g.x}px, ${g.y}px) scale(${g.scale})`;let b=Math.max(8,24*g.scale);c.style.setProperty("--jc-grid-size",`${b}px`),c.style.setProperty("--jc-grid-x",`${g.x%b}px`),c.style.setProperty("--jc-grid-y",`${g.y%b}px`),c.classList.toggle("is-panning",E.kind==="pan")}function re(){let g=t.getCanvas();if(i.renderMarkdown){let b=f=>{!k.has(f)&&!j.has(f)&&(j.add(f),Promise.resolve(i.renderMarkdown(f)).then(N=>{j.delete(f),!a&&(k.set(f,N),m===null&&d===null&&T())}).catch(()=>j.delete(f)))};for(let f of g.nodes)if(f.type==="text")b(f.text);else if(f.type==="file"&&f.file.endsWith(".md")){let N=x.get(f.file);N&&b(N)}}if(i.readPagePreview){for(let b of g.nodes)if(b.type==="file"&&!x.has(b.file)&&!n.has(b.file)){let f=b.file;n.add(f),Promise.resolve(i.readPagePreview(f)).then(N=>{n.delete(f),!a&&(x.set(f,N??""),m===null&&d===null&&T())}).catch(()=>n.delete(f))}}}function We(g,b){if(s||t.isCorrupt()||!i.getActions)return[];let f=null;if(b.kind==="nodes"&&b.ids.length===1){let z=g.nodes.find(D=>D.id===b.ids[0]);z&&(f={kind:"node",node:structuredClone(z)})}else if(b.kind==="edge"){let z=g.edges.find(D=>D.id===b.id);z&&(f={kind:"edge",edge:structuredClone(z)})}if(!f)return[];let N=i.getActions(f);return Array.isArray(N)?N:[]}function K(){if(a)return;A();let g=t.getCanvas(),b=t.getSelection(),f=t.getViewport(),{width:N,height:z}=Y();Ae({toolbarEl:S,zoomEl:P,readOnly:s,corrupt:t.isCorrupt(),hasOpenCanvas:!!i.openCanvas,getIconSvg:i.getIconSvg,onAddText:()=>ye("text"),onAddFile:()=>{_e()},onAddGroup:()=>ye("group"),onFit:()=>U(),onZoomIn:()=>ie(1.2),onZoomOut:()=>ie(1/1.2),onOpenCanvas:i.openCanvas});let D=m!==null||d!==null?{kind:"none"}:b,Q=D.kind==="nodes"?`nodes:${D.ids.join(",")}`:D.kind==="edge"?`edge:${D.id}`:"none";Q!==w&&(w=Q,h=!1),Le({popoverEl:L,canvas:g,selection:D,viewport:f,viewWidth:N,viewHeight:z,readOnly:s,corrupt:t.isCorrupt(),colorMenuOpen:h,edgeMetrics:I,actions:We(g,D),onToggleColorMenu(){h=!h,K()},onSetColor(Se){h=!1;let Z=t.getSelection();if(Z.kind==="nodes"&&Z.ids.length>0){let je=!1;for(let Ke of Z.ids)t.updateNode(Ke,{color:Se})&&(je=!0);je&&M()}else Z.kind==="edge"&&t.updateEdge(Z.id,{color:Se})&&M();T()}})}function ve(){I=Ge({svgEl:C,labelsEl:y,canvas:t.getCanvas(),selection:t.getSelection(),edgeDraft:E.kind==="connect"?E.draft:null,editingEdgeId:d,readOnly:s||t.isCorrupt(),onCommitEdgeLabel(g,b){d=null;let f=t.getCanvas().edges.find(N=>N.id===g);f&&(f.label??"")!==b&&(t.updateEdge(g,{label:b||void 0}),M()),T()},onCancelEdgeLabel(){d=null,T()}})}function T(){a||(A(),t.isCorrupt()?(O.classList.remove("is-hidden"),O.textContent=`Invalid canvas JSON: ${t.getParseError()??"Parse error"}. Editing is disabled so the file will not be overwritten.`):(O.classList.add("is-hidden"),O.textContent=""),l.classList.toggle("is-connecting",E.kind==="connect"),c.classList.toggle("is-connecting",E.kind==="connect"),$e({nodesEl:v,canvas:t.getCanvas(),selection:t.getSelection(),penHoverNodeId:p,editingNodeId:m,readOnly:s||t.isCorrupt(),markdownCache:k,previewCache:x,onCommitText(g,b){m=null;let f=t.getCanvas().nodes.find(N=>N.id===g);f&&f.type==="text"&&f.text!==b&&(t.updateNode(g,{text:b}),M()),T()},onCommitGroupLabel(g,b){m=null;let f=t.getCanvas().nodes.find(N=>N.id===g);f&&f.type==="group"&&(f.label??"")!==b&&(t.updateNode(g,{label:b||void 0}),M()),T()},onCancelEdit(){m=null,T()},onNavigate:i.navigate,onOpenUrl:i.openUrl}),ve(),K(),re())}function he(){let{width:g,height:b}=Y(),f=t.getViewport();return{x:(g/2-f.x)/f.scale,y:(b/2-f.y)/f.scale}}function xe(g,b){if(s||t.isCorrupt())return;let f=_(),N=g==="text"?{id:f,type:"text",x:Math.round(b.x-130),y:Math.round(b.y-70),width:260,height:140,text:""}:{id:f,type:"group",x:Math.round(b.x-200),y:Math.round(b.y-140),width:400,height:280,label:"Group"};t.addNode(N)&&(t.setSelection({kind:"nodes",ids:[f]}),g==="text"&&(m=f),M(),T())}function ye(g){xe(g,he())}async function _e(){if(s||t.isCorrupt())return;let g=i.pickFile?await i.pickFile():typeof window<"u"?window.prompt("Page or file path (e.g. Notes/Project.md):"):null;if(a||!g||!g.trim())return;let b=g.trim().includes(".")?g.trim():`${g.trim()}.md`,f=he(),N=_();t.addNode({id:N,type:"file",x:Math.round(f.x-140),y:Math.round(f.y-90),width:280,height:180,file:b})&&(t.setSelection({kind:"nodes",ids:[N]}),M(),T())}function Ce(){if(s||t.isCorrupt())return;let g=t.getSelection();if(g.kind==="nodes"&&g.ids.length===1){let b=t.getCanvas().nodes.find(f=>f.id===g.ids[0]);b&&(b.type==="text"||b.type==="group")&&(d=null,m=b.id,T())}else g.kind==="edge"&&(m=null,d=g.id,T())}function we(g){let b=t.getSelection();if(b.kind!=="nodes"||b.ids.length!==1)return;let f=t.getCanvas().nodes.find(N=>N.id===b.ids[0]);if(f)if(f.type==="file"&&i.navigate){let N=f.subpath?`${H(f.file)}${f.subpath}`:H(f.file);i.navigate(N,g)}else f.type==="link"&&(i.openUrl?i.openUrl(f.url):typeof window<"u"&&window.open(f.url,"_blank","noopener,noreferrer"))}function ke(g,b,f){let N=t.getViewport(),z=J(N.scale*g,.1,4),D=(b-N.x)/N.scale,Q=(f-N.y)/N.scale;t.setViewport({x:b-D*z,y:f-Q*z,scale:z}),K()}function ie(g){let{width:b,height:f}=Y();ke(g,b/2,f/2)}function U(){let{width:g,height:b}=Y();t.setViewport(Oe(t.getCanvas().nodes,g,b)),T()}function se(g){let b=t.getCanvas().nodes.find(D=>D.id===g);if(!b)return;let{width:f,height:N}=Y(),z=t.getViewport().scale;t.setViewport({x:f/2-(b.x+b.width/2)*z,y:N/2-(b.y+b.height/2)*z,scale:z}),t.setSelection({kind:"nodes",ids:[g]}),T()}let Fe=Xe({rootEl:l,viewportEl:c,session:t,readOnly:s,clientToWorld:V,onDirty:M,renderAll:T,renderChrome:K,renderEdgesOnly:ve,setGesture:g=>{E=g},getGesture:()=>E,setPenHoverNodeId:g=>{p=g},getPenHoverNodeId:()=>p,setEditingNode:g=>{m=g},setEditingEdge:g=>{d=g},closeColorMenu:()=>{h=!1},startEditSelection:Ce,openSelectedNode:we,addTextAtWorld:g=>xe("text",g),zoomAroundScreenPoint:ke,zoomBy:ie,fitToView:U}),R=!1,G=null;function ae(g){let b=c.getBoundingClientRect(),f=b.width>0&&b.height>0;if(g){f?(G=null,R=!1,se(g)):(G=g,R=!1,T());return}if(t.getCanvas().nodes.length>0){f?(R=!1,U()):(R=!0,T());return}R=!1,G=null,T()}let Ee=typeof ResizeObserver<"u"?new ResizeObserver(()=>{let g=c.getBoundingClientRect();if(g.width>0&&g.height>0){if(G){let b=G;G=null,se(b);return}if(R){R=!1,U();return}}K()}):null;return Ee?.observe(l),ae(e.initialFocusNodeId),{getText:()=>t.getText(),getCanvas:()=>t.getCanvas(),isDirty:()=>t.isDirty(),markSaved:g=>t.markSaved(g),applyExternalText(g,b,f){let N=t.applyExternalText(g,b);return N.error?(b||(m=null,d=null,T()),N):(b?f?ae(f):T():(m=null,d=null,ae(f)),N)},addNode(g){let b=t.addNode(g);return b&&(t.setSelection({kind:"nodes",ids:[b.id]}),M(),T()),b},updateNode(g,b){let f=t.updateNode(g,b);return f&&(M(),T()),f},replaceNode(g,b){let f=t.replaceNode(g,b);return f&&(M(),T()),f},deleteSelection(){let g=t.deleteSelection();return g&&(M(),T()),g},startEdit:()=>Ce(),openSelected:(g=!1)=>we(g),centerOnNode:se,fitToView:U,focus(){l.focus({preventScroll:!0}),h=!1},destroy(){a||(a=!0,Fe(),Ee?.disconnect(),o.replaceChildren())}}}export{ue as computePinchTransform,me as createCanvasSession,ge as createPointerTracker,_ as generateId,pe as mergeCanvas,Ot as mountCanvasEditor,oe as parseCanvas,le as serializeCanvas};
