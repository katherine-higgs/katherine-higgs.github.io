# Emmy v1.0 · blog and teaching tools preview

## Try it first
Unzip into a new folder and open the top-level `index.html` in Chrome. The root address opens the planner directly. The Emmy wordmark in the planner links back to /emmy/, the homepage. Use an HTTP preview or GitHub Pages to test the cross-tab **Add to slide** bridge as a same-origin workflow; if a browser restricts cross-tab communication for `file:` pages, use **Download diagram** for the offline preview.

## 3.1.2: booklet pages and hidden edges
- In **Slides**, select a slide and click **Booklet page**. Enter a page or range, such as 12 or 12–14; leave it blank or use **Remove label** to hide it. The reference stays on this slide in Teach, including panel focus, and in rendered slide exports.
- In **Visualisers → 3D shapes & nets**, choose **Hidden edges (dotted)**. In Present or Teach, find the checkbox under **Diagram text**. Dots appear on hidden edges of the folded solid, never on the flat net. Set it in a slide diagram’s Properties (or Edit 3D diagram) if you want it on by default; changes in Teach are temporary.

## 3.1.1: triangular prisms and We Do
- The folded triangular prism shows the three cross-section side lengths and the prism length separately, even when two are equal. While rotating, an off-angle measurement without a visible edge appears just below the diagram. The measurement switch still hides them when you want.
- Focus We Do and Focus You Do use the actual block placement and fit the starting view to the visible content. Reopen an existing lesson JSON in this preview; there is no need to recreate its older interactive nets.

## Try a 3D solid and its net
- In **Planner → Slides → Diagram**, pick a normal 3D solid. Open **Teach** and use **Rotate 3D**, **Unfold net** and **Fold net** on that same diagram. The temporary view in Teach does not change the saved starting pose. Existing Emmy diagram blocks work too; static images do not.
- Or open **Emmy → Visualisers → 3D shapes & nets**. Use **Flat net** or **Folded solid**, then drag the solid or use **Turn / Tilt**. Tilt past 90° to show the underside.
- **Diagram text** controls folding status, measurement summaries and colour grouping. The default keeps opposite faces paired on boxes; choose **All congruent faces** to give equal-size, equal-shape faces the same colour. For example, all six cube faces then match.
- Prisms and the square-based pyramid animate. Cylinders and cones switch to an exact flat diagram (rectangle with two circles, or sector with a circle). A sphere rotates but has no exact flat net; the app can explain why.

## Proposed GitHub Pages layout
- `/` Redirects directly to `/emmy/`.
- `/emmy/` Emmy homepage and quick links to manipulatives.
- `/emmy/planner.html` Lesson planner, Slides and Teach.
- `/emmy/explore.html` Searchable visualisation suite and presentation board.
- `/visualisers.html` and `/slides/index.html` Forward older bookmarks.
- `/archive/visualisers.html` The original visualisers from the public repository.
- Keep `.nojekyll` at the publishing root.

## When you choose to publish
Save existing lessons as JSON and keep private school materials out of Git. Use a new branch in the existing `mikeyhiggs/mikeyhiggs.github.io` repository; copy the **contents** of this preview folder to the intended publishing root, not the folder itself. Review the diff against the current branch, especially `index.html` and `visualisers.html`. Only merge once you’re happy with the preview. This ZIP does not set up GitHub Pages, push to GitHub, or change anything live.

## Manipulatives
Signed counters, fraction area models, ratio sharing bars, reverse percentage bars, signed algebra tiles, equation balance, a circle angle lab, mean as equal sharing, and a two-dice sums experiment. In **Present**, use **Show controls** to access settings without leaving the board. Use **Reveal answer** when you choose. Opening a visualiser on its own never changes a lesson.


## About page and blog updates
- Edit `emmy/about.md` to update the About page. The page reads this Markdown file directly.
- Put blog posts in `emmy/blog/` as Markdown (`.md`) files.
- Add each post to `emmy/blog/posts.json` with `file`, `title`, `date` (`YYYY-MM-DD`) and `excerpt`. GitHub Pages is static hosting and does not expose automatic directory listings, so the manifest is the small index that tells the Blog page which Markdown files to show.
- Markdown supports headings, paragraphs, bold, italics, lists, blockquotes, inline code and links.


## Lesson information fields
The lesson information and objectives section uses a responsive two-column layout on larger screens and a single-column layout on smaller screens. Labels sit above consistently sized free-text fields to avoid cramped inline label/input alignment. The styling lives in `emmy/planner3.css`.


## Blog status
The Markdown blog folder and posts manifest are retained for a future release, but Blog links are intentionally hidden from the public navigation and homepage until there is content to publish.


## Question options layout
The expanded question-options area uses a responsive two-column form layout with labels above consistent-width controls. Longer fields (scaffold and private notes) span the full width; the maths symbol toolbar sits on its own row. On narrow screens the form stacks into one column. The flower petals in the Emmy wordmark are now purple.


## Homepage illustration
The homepage hero illustration is a self-contained SVG in `emmy/index.html`. It uses simple geometric shapes with clearly separated areas: an isometric prism, a quartered circle and an equation strip. Edit the SVG directly if you want to change the illustration later.


## Homepage theme synchronisation
The homepage reads the same `maths-studio-preferences` localStorage record as Planner Settings. The selected Accent colour updates the homepage buttons, stamp, headings, notebook panel, graph-paper grid and purple illustration strokes. The existing Seasonal theme preference is also applied on the homepage via `seasonal.js`. Because preferences are stored locally per browser and domain, open the homepage and planner on the same published domain/browser profile to share the selection.


## Theme cache refresh
The homepage stylesheet reference is versioned as `site.css?v=351` so browsers and GitHub Pages fetch the updated accent-aware homepage styles instead of a cached earlier stylesheet.
