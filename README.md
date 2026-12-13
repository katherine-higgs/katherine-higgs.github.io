# Emmy

Hi, I'm Katherine.

I originally made Emmy because I wanted a replacement for Google Slides
that worked a bit better for maths lessons. Then I got a bit carried away,
so there's a lesson planner and printable bits in here too.

It's very much a work in progress, I hope you find it useful : ) x

- **Home** — `emmy/index.html`
- **Lesson planner** — `emmy/planner.html` (plan → slides → present, print, export)
- **About** — `emmy/about.html`
- **Christmas Wordle** — `christmas-wordle.html` and **Christmas
  Connections** — `christmas-connections.html` (both linked from the
  homepage while the Christmas theme is on, and from the About page)

## Running Emmy

Emmy is a static website — there is nothing to install and no build step.

- **Just try it:** unzip this folder and open `index.html` in a modern browser.
  Most of Emmy works this way; features that load files (such as the About
  page text, and embedding slide backgrounds when saving/exporting) work
  best when hosted. If the slide backgrounds cannot be loaded locally when
  saving, Emmy still saves the lesson file without embedding them and tells
  you so; hosting Emmy avoids that.
- **Host it (recommended for sharing):** upload the *contents* of this folder
  to any static host — for example GitHub Pages (Settings → Pages → deploy
  from your branch, root folder), Netlify, or school web space — keeping the
  `emmy/` folder intact. The included `.nojekyll` file keeps GitHub Pages
  serving every file as-is. Then share the link.

A current version of Chrome, Edge, Firefox or Safari is recommended,
especially for presenting full-screen and exporting slides.

## Privacy and saving lessons

- Emmy runs **entirely in the browser**. There is no account and no cloud
  copy of your lessons; nothing is uploaded. (The optional PDF features
  load their PDF library from a public CDN when you use them; your lesson
  data and files still stay on your device.)
- Work in progress may be kept in browser storage on that device, but
  browsers can clear it. To keep a lesson, use **File → Save lesson** in the
  planner: you get an Emmy lesson file (`.json`) you can reopen later, move
  between computers, or share with a colleague.
- **Private teacher notes** are for the teacher only. They are not shown when
  presenting or in pupil-facing materials. Note that PowerPoint exports
  include them as speaker notes for your own copy — do not share that file
  with pupils.
- Slides can also be exported as PowerPoint or PDF, and plans/materials
  printed, from the planner.
- **Import slides:** File → Import slides… brings in a PDF, a PowerPoint
  (.pptx) file, or images (PNG/JPG/WebP, one slide each) so you can present
  slides made elsewhere with Emmy's timer, banners, ink and teacher notes.
  Google Slides decks need downloading as PDF or PowerPoint first
  (File → Download). Imported slides are pictures — their original text and
  animations cannot be edited in Emmy, but you can add Emmy blocks, banners
  and notes on top, print them, and export them again. PowerPoint speaker
  notes arrive as private teacher notes. PowerPoint import redraws text,
  shapes, pictures and tables as faithfully as it can in the browser;
  charts, SmartArt and some effects may simplify, so exporting a deck as
  PDF first gives an exact copy. Large decks make large lesson files and
  may be too big for browser autosave — Emmy warns you, and File → Save
  lesson keeps them safely.
- **Missing blocks:** insert a □ into an equation (e.g. 4 □ 5) with the □
  button in the symbol strip or beside the question/LaTeX box, or press
  Ctrl/Cmd+Shift+B — handy for mini-whiteboard symbol questions.
- We do / You do pairs live in one teaching chunk: ＋ Pair or Duplicate adds
  another pair in the same chunk; adjacent chunks can be merged. Each slide
  can show a Whiteboards / What if…? / Reset banner or none. Print can print
  all Do Now slides, with an optional Snowflakes Do Now template — the
  original layout framed by snowflakes. Choose it with the Template menu
  on a Do Now slide (adding it needs the Christmas theme; removing it back
  to Standard works in any theme), or tick it in Print (shown and ticked
  only when the Christmas theme is on). A template chosen on a slide —
  including Standard — is respected when printing.

## Folder layout

```
index.html            Opens the Emmy homepage
christmas-wordle.html Christmas Wordle game
christmas-connections.html Christmas Connections game
visualisers.html      Redirect to the planner (visualisers are not in the UI)
site.css              Shared homepage/about styling
slides/               Redirect for older planner links (slides/)
.nojekyll             Keeps GitHub Pages serving every file as-is
emmy/                 The app itself (planner, about, assets)
emmy/vendor/          Bundled libraries, with their licences
```

There is no `planner.html` at the top level — the planner is
`emmy/planner.html`, so a link to a top-level `planner.html` will not work.
Older `slides/` links and `visualisers.html` redirect to the planner.

`emmy/fonts-local.css` only contains commented-out, optional declarations
for self-hosted fonts you supply yourself; it references no font files that
Emmy needs, so nothing is broken if those files are absent.

Please keep the vendor licence files in `emmy/vendor/` if you redistribute
Emmy.
