# Open Emmy at a fresh address

This bundle uses the already committed app, with its URL changed from /emmy/ to /emmy-tools/. It does not require changing, re-enabling, or deleting the old Emmy repository.

## Apply the update
1. Unzip the download. Open the extracted folder so you can see index.html and the emmy-tools folder.
2. In the mikeyhiggs.github.io GitHub repository, stay on the main Code page, not inside a folder. Pick Add file → Upload files.
3. Drag the contents of the extracted folder into the upload box. Do not upload the ZIP or the extracted outer folder itself. If using a local checkout, copy the contents in without deleting anything.
4. Commit changes. Keep the existing Pages settings. When the Pages build completes, open the normal homepage and click Emmy.

Do not delete the existing emmy folder or alter the separate archived repo. This update doesn't move your private lesson JSON files.


## Try it first
Unzip into a new folder and open the top-level `index.html` in Chrome. The personal homepage, Emmy homepage and tools are all static. Use an HTTP preview or GitHub Pages to test the cross-tab **Add to slide** bridge as a same-origin workflow; if a browser restricts cross-tab communication for `file:` pages, use **Download diagram** for the offline preview.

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
- `/` Unnamed personal homepage in a cream and lavender notebook theme. Emmy is its only link; add future content below the opening panel in the top-level `index.html`.
- `/emmy-tools/` Emmy homepage and quick links to manipulatives.
- `/emmy-tools/planner.html` Lesson planner, Slides and Teach.
- `/emmy-tools/explore.html` Searchable visualisation suite and presentation board.
- `/visualisers.html` and `/slides/index.html` Forward older bookmarks.
- `/archive/visualisers.html` The original visualisers from the public repository.
- Keep `.nojekyll` at the publishing root.

## When you choose to publish
Save existing lessons as JSON and keep private school materials out of Git. Use a new branch in the existing `mikeyhiggs/mikeyhiggs.github.io` repository; copy the **contents** of this preview folder to the intended publishing root, not the folder itself. Review the diff against the current branch, especially `index.html` and `visualisers.html`. Only merge once you’re happy with the preview. This ZIP does not set up GitHub Pages, push to GitHub, or change anything live.

## Manipulatives
Signed counters, fraction area models, ratio sharing bars, reverse percentage bars, signed algebra tiles, equation balance, a circle angle lab, mean as equal sharing, and a two-dice sums experiment. In **Present**, use **Show controls** to access settings without leaving the board. Use **Reveal answer** when you choose. Opening a visualiser on its own never changes a lesson.
