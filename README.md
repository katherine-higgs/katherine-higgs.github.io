# Emmy

Hi, I'm Katherine. I'm training to be a secondary maths teacher.

I originally made Emmy because I wanted a replacement for Google Slides
that worked a bit better for maths lessons. Then I got a bit carried away,
so there's a lesson planner and printable bits in here too.

It's very much a work in progress, I hope you find it useful : ) x

- **Home** — `emmy/index.html`
- **Lesson planner** — `emmy/planner.html` (plan → slides → present, print, export)
- **About** — `emmy/about.html`

## Running Emmy

Emmy is a static website — there is nothing to install and no build step.

- **Just try it:** unzip this folder and open `index.html` in a modern browser.
  Most of Emmy works this way; a few features that load files (such as the
  About page text) work best when hosted, and fall back gracefully locally.
- **Host it (recommended for sharing):** upload the *contents* of this folder
  to any static host — for example GitHub Pages (Settings → Pages → deploy
  from your branch, root folder), Netlify, or school web space — keeping the
  `emmy/` folder intact. The included `.nojekyll` file keeps GitHub Pages
  serving every file as-is. Then share the link.

A current version of Chrome, Edge, Firefox or Safari is recommended,
especially for presenting full-screen and exporting slides.

## Privacy and saving lessons

- Emmy runs **entirely in the browser**. There is no account and no cloud
  copy of your lessons; nothing is uploaded.
- Work in progress may be kept in browser storage on that device, but
  browsers can clear it. To keep a lesson, use **File → Save lesson** in the
  planner: you get an Emmy lesson file (`.json`) you can reopen later, move
  between computers, or share with a colleague.
- **Private teacher notes** are for the teacher only. They are not shown when
  presenting and are not included in pupil-facing materials.
- Slides can also be exported as PowerPoint or PDF, and plans/materials
  printed, from the planner.

## Folder layout

```
index.html          Opens the Emmy homepage
site.css            Shared homepage/about styling
slides/             Redirect for older planner links
emmy/               The app itself (planner, about, assets)
emmy/vendor/        Bundled libraries, with their licences
```

Please keep the vendor licence files in `emmy/vendor/` if you redistribute
Emmy.
