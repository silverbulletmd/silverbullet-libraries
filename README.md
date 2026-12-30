# SilverBullet libraries

Optional libraries maintained by the SilverBullet project, for both SilverBullet Server and Desktop. These are installed into your space, separately from the core library.

## Installation

Open **Workbench → Libraries** and add this repository:

```
github:silverbulletmd/silverbullet-libraries@main/Library/Repository/SilverBulletMD.md
```

Then install **Dashboard** from the available libraries. You can also install [Dashboard](Library/silverbulletmd/Dashboard.md) directly using this URI:

```
github:silverbulletmd/silverbullet-libraries@main/Library/silverbulletmd/Dashboard.md
```

## Available libraries

* [Dashboard](Library/silverbulletmd/Dashboard.md): `widgets.chip`, `widgets.bars`, `widgets.stat` and `widgets.grid`, with theme-aware styles, click handlers and usage examples. Previously bundled in core's edge builds; install this library to continue using the same API names.
* [Pele](Library/silverbulletmd/Pele.md): draws ` ```mermaid ` blocks with [Pele](https://pele.run/), a fast renderer for Mermaid syntax, with zoom, pan and theme-aware colors, plus a `pele.*` API for diagrams built from your space's data. Don't install it alongside the Mermaid library: both draw ` ```mermaid ` blocks.
* [CSV](Library/silverbulletmd/CSV.md): indexes the rows of CSV files as objects of a tag, declared with a `csv` field in `tag.define` (paths or globs). Columns are typed by the tag's schema, or by their content where it has none; `csv.parse` is available for scripts.
* [Canvas](Library/silverbulletmd/Canvas.md): interactive visual editor, transclusion (`![[Board.canvas]]`) & embed widget (` ```canvas ` and `canvas.render`), programmable markup bar (`canvas.markupBar.define`), and Space Lua indexer for JSON Canvas (`.canvas`) files, indexing `canvas`, `canvas-node`, and native `relation` objects.
* [iA Writer Quattro](Library/silverbulletmd/Fonts/iAWriterQuattro.md): the proportional sibling of iA Writer Mono, for the editor or interface. Adds it to Configuration → Appearance; SIL Open Font License, files included.
* [Georgia](Library/silverbulletmd/Fonts/Georgia.md): the screen serif that comes with macOS, Windows and iOS, for the editor or interface. Adds it to Configuration → Appearance; uses the installed copy, no files included (Georgia's license doesn't allow it).
* [Gelasio](Library/silverbulletmd/Fonts/Gelasio.md): a free serif with Georgia's proportions that works on every device, for the editor or interface. Adds it to Configuration → Appearance; SIL Open Font License, files included.
* [Lora](Library/silverbulletmd/Fonts/Lora.md): a serif with brushed, calligraphic curves, for the editor or interface. Adds it to Configuration → Appearance; SIL Open Font License, files included.
* [Literata](Library/silverbulletmd/Fonts/Literata.md): a serif made for long reading on screens, for the editor or interface. Adds it to Configuration → Appearance; SIL Open Font License, files included.
* [Crimson Pro](Library/silverbulletmd/Fonts/CrimsonPro.md): an old-style book serif, for the editor or interface. Adds it to Configuration → Appearance; SIL Open Font License, files included.
* [JetBrains Mono](Library/silverbulletmd/Fonts/JetBrainsMono.md): a monospace font made for code, for the code font. Adds it to Configuration → Appearance; SIL Open Font License, files included.

## Development

Keep library pages under `Library/silverbulletmd/` and list every library in [Library/Repository/SilverBulletMD.md](Library/Repository/SilverBulletMD.md). Library pages include their documentation, `space-lua` implementation and `space-style` styles.

Tests for a library's Space Lua go in `tests/`. They run on SilverBullet's Space Lua runtime, so they run from the SilverBullet app checkout this repository is a submodule of: `npx vitest run libraries/tests` there, or `npm test` with everything else.
