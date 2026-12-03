# Emmy 3.0.9 · blog and teaching tools preview

## Try it first
Unzip into a new folder and open the top-level `index.html` in Chrome. The personal homepage, Emmy homepage and tools are all static. Use an HTTP preview or GitHub Pages to test the cross-tab **Add to slide** bridge as a same-origin workflow; if a browser restricts cross-tab communication for `file:` pages, use **Download diagram** for the offline preview.

## Try the folding nets
- Open **Emmy → Visualisers → 3D shapes & nets**. The cuboid starts flat so you can see all three matching colour pairs. Choose **Folded solid**, then drag to rotate or use **Turn / Tilt**. **Diagram text** controls measurements, the folding caption and the summary.
- In **Planner → Slides → Diagram → Interactive 3D nets**, choose a shape and **Add live net to slide**. In **Teach**, use **Fold net**, **Rotate 3D** and **Diagram text**. A normal 3D diagram or a static screenshot does not gain folding controls; insert a live net instead.
- To try this revision locally, unzip it into a new folder and open its own top-level `index.html`. Existing saved live nets render with the new code in the new preview.

## Proposed GitHub Pages layout
- `/` Unnamed personal homepage in a cream and lavender notebook theme. Emmy is its only link; add future content below the opening panel in the top-level `index.html`.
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
