# Arca dei Colori — contract for drawing-style files

**Arca dei Colori** is a Christian colouring web app for tablets (Italian UI, pen or finger). The gallery is split into
styles ("formati"); every style needs **50 line-art drawings** to colour. You author the file(s) for the style(s) named
in your brief. Plain browser JavaScript, no build step, no dependencies.

## 1. What a drawing is

- An SVG of 1000×1000 units built with the art kit `js/artkit.js` (global `window.ADC.Art`, call it `A`).
  `A.svg(body, { sw })` wraps your shapes: white page, one group with `fill="#fff" stroke="#111" stroke-width="sw"`,
  round joins and caps. Read `js/artkit.js` in full before you start (280 lines), and read `js/drawings-4.js`
  (a finished mandala plus small helpers) as the model of what a good file looks like. `js/drawings-2.js` and
  `js/drawings-3.js` show scenes with people (`A.person`).
- The app rasterises the drawing at 2048×2048, finds the **closed regions** between dark lines, and the user taps a
  region to fill it (or paints with brushes that stay inside the region). Colour goes under the lines.
- Shapes are white-filled and drawn back to front: a later shape covers earlier ones. Use this to build clean overlaps
  (draw the far things first). `A.open(d)` draws a line without fill; `A.thin(body, w)` draws thinner detail lines;
  `A.dot` is a filled black dot (eyes); `A.band(d, w)` is a thick outlined ribbon; `A.clip(shapeD, body)` clips content
  inside a shape; `A.tf` / `A.at` move, scale and mirror paths written with absolute commands `M L C Q A Z`.

## 2. Rules every drawing must follow

1. **Closed regions.** Every area meant to be coloured is closed by lines. A contour that separates two regions is at
   least 3.5 units wide (use `sw` 4–6 for main outlines). Thin decorative lines (2.6–3.2) may sit inside a region and
   need not close.
2. **No slivers.** Two lines either clearly touch/overlap or stay at least 12 units apart. No region thinner than ~14
   units, and the smallest region should be about 22×22 units or more (tiny black dots excepted).
3. **Region count** by level: `1` Facile 10–45 zones, `2` Medio 45–120, `3` Ricco di dettagli 120–320. Aim for roughly
   15 easy, 20 medium, 15 rich per style unless your brief says otherwise.
4. **Fill the page.** The subject occupies at least ~70% of the page. Shapes either keep a margin of ≥20 units or bleed
   fully off the page. Do not leave a huge empty background: add structure (ground, sky bands, rays, frame, scattered
   motifs) so the background is a few pleasant regions rather than one blank sheet.
5. **Only black lines on white.** No colours, no `<text>`, no `<image>`, no external references, no scripts, no
   filters. Exceptions are stated in the brief of the styles that need them (`grigi`, `numeri`).
6. **Repeatable.** `make()` returns the same picture every time. For any variation use `A.rng(seed)` (see artkit);
   never `Math.random`, never dates. (Clip ids made by `A.clip` may change between calls: that is fine.)
7. **Light.** `make()` under ~40 ms, SVG under 260 KB. Numbers are rounded with `A.n`.
8. **Permanent ids.** `id` is `<style>-<slug>` (lowercase, digits, hyphens). Users' saved work points to it forever.

## 3. Quality bar

- **Fifty different drawings**: different subjects or compositions, not one picture with jitter. Generators are welcome
  where the style is pattern-like, but every output must be clearly distinct and good on its own.
- The owner asked for drawings that look **more beautiful and more realistic** than simple clip-art: think of a
  published colouring book. Natural proportions, smooth curves (cubic/quadratic béziers, not jagged polygons), layered
  depth, considered composition. Stylised styles (kawaii, chibi, cute, cozy, doodle) stay stylised but polished.
- Subjects are recognisable at thumbnail size.
- Wholesome and compatible with a Christian family app: Bible subjects, creation and nature, home, feast days.
  No occult or magic symbols, no violence, no characters or logos from existing franchises.
- Titles in **Italian**, unique within the style, short. Optional `ref` (Bible reference such as `Salmo 23,1`) and
  optional `text` (one short Italian sentence in your own words) for subjects where they fit.

## 4. File format

`js/stili/<style>.js`:

```js
/* Arca dei Colori — stile <Nome> */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n;
  // helpers private to this file…
  ADC.addDrawings('<style>', [
    { id: '<style>-nome', title: 'Titolo in italiano', level: 2, ref: 'Salmo 23,1', text: 'Una frase breve.',
      make() { return A.svg(/* shapes */ '', { sw: 5 }); } },
    // … 50 in all
  ]);
})();
```

- Do **not** call `ADC.addStyle` (styles live in `js/stili.js`). Do **not** edit any file other than the ones your
  brief assigns. No git commands, no installs, no downloads.
- The file must load in a browser and in Node: no DOM access at load time or inside `make()`.
- If two files of yours share helpers, expose them from the first on `A.<namespace>` and say so in your report.

## 5. Tools (Git Bash, from the project root)

Use a **profile name unique to you** (your style id) so parallel runs do not collide. Write pictures only into the
scratchpad folder given in your brief.

1. Quick check without a browser:
   `node dev/verifica.js <style> <files in load order>`
2. Look at the drawings (20 per sheet), then open the PNG with the Read tool and really look:
   `bash dev/scatta.sh <profile> <out.png> "file=stili/<style>.js&stile=<style>&da=0&n=20&cols=5" 1500 1320`
   One drawing large: `"file=stili/<style>.js&id=<id>&cols=1" 1000 1060`
   (`file=` takes comma-separated paths inside `js/`, loaded in order, e.g. `file=soggetti.js,stili/mosaico.js`.)
3. Count regions the way the app will:
   `bash dev/rapporto.sh <profile> "file=stili/<style>.js&stile=<style>"`
   It flags too few/too many zones, too many small zones, and slivers.

You must view **every** drawing at least once on a contact sheet and fix what fails: unrecognisable subjects, lines
crossing faces, crowded or empty pages, shapes poking out where they should be covered, slivers. Iterate until the
whole set is something you would be glad to hand to a paying customer.

## 6. Report back (plain text)

Files written; number of drawings per style and level mix; anything you exposed for others; ids of drawings you
consider weak; what you did not manage. Be factual: say what you checked and what you did not.
