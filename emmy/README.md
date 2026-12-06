# Emmy 3.0.7 preview

## 3.1.0: solid and net are one diagram
In Slides, select an ordinary 3D shape from **Diagram**. In Teach, rotate and unfold that same shape. Saved Emmy 3D blocks use the unified controls; static screenshots do not. Drawing settings in Teach are temporary. Visualise has the same renderer and can insert a 3D diagram or a static image. Cubes, cuboids, prisms and the square-based pyramid animate; cylinders and cones switch to their exact flat nets. Spheres rotate but cannot flatten exactly.


- Cube and cuboid nets use red, yellow and blue in opposite-face pairs. The same colours follow their faces as the net folds or rotates; the two triangular ends of a triangular prism also share a colour.
- Net measurements, folding status and the measurement summary are separate. Extra text starts off. The flat triangular prism no longer repeats the same measurement text on both ends.
- A folded cube or cuboid shows at most one dimension on a visible edge per direction. A cube still shows all three equal measurements in a three-quarter view. An edge pointing into the screen can lose its label at a square-on angle. Folded measurements can also be turned off.
- Set the starting text in the net editor or Visualise. In Teach, use **Net text** for the optional heading/summary and **Hide measurements** for on-shape labels. Teach changes are temporary. Visualise’s presentation board has a **Net text** button too.
- The existing read-only misconception guide is unchanged. Browser preview only; no live deployment.

---

# Emmy 3.0.6 preview

From **Build**, use **Misconceptions** on a question card or hinge. In **Slides**, use **Misconceptions** in Question tools. This is a read-only teacher reference, separate from **Spot mistake**. It can suggest a known skill from a structured example or clear wording; select the skill yourself for screenshots, mixed questions or unclear wording. Worked examples and their wrong answers are separate from your current question. Nothing is automatically saved, inserted, or shown in Teach.

---

# Emmy 2.0.5

**Install:** Back up your repository and lesson JSON files. Extract the eight files in the cumulative 2.0.5 update ZIP into an existing 2.0, 2.0.1, 2.0.2, 2.0.3 or 2.0.4 repository, or use the complete ZIP for a fresh installation. Commit and refresh; the header reads `v2.0.5 web`. Never commit private school template packs or lesson files to a public repository.

## Mathematical literacy (2.0.5)

- Turn and talk: add an optional sentence stem directly below the questions. Emmy reserves a footer on each generated discussion slide, including paired comparisons. Leave it empty for the previous layout. Long prompts and unusual school backgrounds may need a preview check.
- Add activity → Read notation: enter mathematical notation and the wording to read aloud. Plain Unicode notation works immediately; enable Typeset as LaTeX for fractions, roots and other notation. The wording is visible by default, or tick Hide reading until Answers for retrieval. Each expression produces one slide, with the speaking icon. No audio or automatic reading is generated; the teacher supplies the intended mathematical wording.
- Both activities are saved with the lesson JSON; no new storage or network calls.

## I say / We say (2.0.4)

- Add activity → I say / We say. Edit a word, phrase or sentence once; Emmy creates one slide per phrase with a speaking icon and I say / We say heading. Model and repeat on the same slide. Add, reorder or remove phrases inline. Existing two-slide rehearsal activities are retained until edited.
- Definition → Practise aloud creates a new rehearsal activity immediately afterwards using the term and definition. School backgrounds, accessibility settings, notes and JSON saving are retained. No microphone, audio recording or automatic speech is used.
- Verification: isolated Chromium passed creation, text edits, preview navigation, phrase addition/reordering/removal, JSON roundtrip, Teach navigation, definition reuse and coexistence with cloze. Actual classroom and full export testing remain outstanding.

## Vocabulary activities (2.0.2)

- Add activity → Definition: edit a key word and definition directly in the notebook. Add more definitions for one slide per term. Review as blanks inserts a new recall activity immediately afterwards, hiding the key word initially.
- Add activity → Fill in the blanks: type the complete sentence, then put the missing words or phrases in [square brackets], or select text and click Make selected text a blank. Multiple blanks are supported. The word bank is optional and alphabetised. The default slide uses a whiteboard layout, so the existing 20s / 1m / 2m quick timers are available, along with a configurable activity timer. Answers replaces the masked sentence with the full sentence, and Hide answers restores it. All blanks reveal together; the completed sentence may wrap differently. Use short definitions and sentences for readability. The bracket notation is reserved for blanks in these activities.
- Vocabulary slides use existing blank and whiteboard school templates if selected. Notes, ordering, duplicate activities and JSON saving work as before. No pupil response collection or additional storage is introduced.
- Verification: isolated Chromium (injected local scripts, CSP/hosting not exercised) passed creation, inline edits, selected-word marking, multiple blanks, optional bank, definition-to-recall insertion, quick timer controls, reveal/hide, item addition/reordering/deletion, project roundtrip and school-template answer PNG rendering. The earlier inline maths/theme/Teach Another smoke test passed again. Actual school hardware and full print/PDF/PPT regression remain untested.

## 2.0.1 refinements (included)

- The lesson notebook now shows question cards directly inside activities. Edit numeric values and written prompts in place (committed on leaving the field); the compiled slides update automatically. Click a question heading to preview its slide. Develop makes an editable copy; Another creates a validated random question by changing a supported numeric property while retaining the question type, or choosing a different recipe variant. It is not a guarantee of identical difficulty. Options reveals shape, rotation and other fields. Use More tools for bulk generation, LaTeX, screenshots and advanced editing. New free-text activities start with an editable placeholder: replace it before teaching.
- Insert an activity between existing ones, reuse a question in another activity, collapse individual activities, show answers in the notebook, or hide the presentation preview. The original activity editor and Classic editor remain available. Activities with manually altered slides retain those slides and use the existing-slide workflow rather than silently regenerating them.
- Theme is visible on the main workspace. Import the existing private Emmy template JSON pack with Import and apply, or Manage individual backgrounds for PNG/JPG/WebP uploads. School backgrounds are immediately enabled for generated slides. Use Save school theme on this device to retain an optional browser-local default for new lessons. Forget saved school theme clears that preference, not existing lesson backgrounds. No private assets are included in the distribution; lesson JSON still embeds backgrounds. Raw PowerPoint import is not new functionality in this release. School templates with unusual margins or comparison headers should be visually checked.
- In Teach mode, Another creates a random fresh question on supported slides, keeps the original and preserves left-panel ink for paired slides. Structured individual/paired example activities keep their editable examples after inserting a supported variant. Arbitrary text, custom wording/scaffolds, static screenshots and unsupported layouts do not receive automatic structured random variation; older supported recipe/diagram slides use their legacy safe variation rules with random selection. Some legacy manually edited slides still need the Classic editor.
- The tagline is removed from both Create and Visualise. The prior 2.0 font choices and existing teaching engine remain.

**Verification:** Isolated Chromium tests passed for inline dimension edits, shape and rotation, radius/diameter, Develop and Another, mid-lesson activity insertion, prompt edits, collapse/expand, hiding and restoring preview, private pack import and device default, switching back to Emmy, project roundtrip, teaching Another and returning to an editable activity. Syntax and ZIP checks passed. Full classroom hardware, actual hosted deployment, all legacy slides and export regression tests remain outstanding. No changes to font assets or live net engine.

---

# Emmy 2.0 — Design learning, not slides

**Install:** back up your existing repository and lesson JSON files. If you are on 1.1.1, extract the update ZIP into the repository root, replacing the existing files. For any earlier version, use the complete ZIP. Commit and refresh. Header reads `v2.0 web`. Do not publish your private school template pack or lesson data in the repository.

## The new workspace

- Open Emmy to a blank activity list. Add a teaching activity rather than a slide: Worked examples, Exposition, Turn and talk, Mini-whiteboards, Diagnostic question, Independent practice, Do Now or Custom content. The live presentation preview updates when you save an activity. Use the top-right Teach button to begin at slide 1 or Teach from here to start at the previewed slide.
- The shared question editor starts with one example; choose a question type, change parameters and use Develop selected to copy the question. Shape changes retain compatible base and height, and rotation keeps the mathematical answer unchanged. Repeat with increments is optional. Use existing question copies examples from other structured activities; replace the current question or append it. Free-text questions can include a screenshot or typeset LaTeX. Generated wording and scaffolds can be customised. Check all examples before use.
- Choose how to present examples, including paired modelling, one question per slide, or comparison of two examples. Turn and talk supports a shared comparison prompt. Do Now and practice can generate four-question grids. Teaching notes, timing and lesson-wide notes are optional. Use the activity controls to reorder, duplicate, edit or remove an activity. Save JSON to retain both the editable activity data and the compiled slides. The preview, Teach, print and export use the same slide engine.
- The Classic editor remains accessible for existing lessons, free layout editing, advanced diagram tools, live nets, and Visualise integration. Older project slides are not recompiled automatically. A structured activity edited directly in Classic editor or altered by Teach's live Another shortcut becomes an existing-slides activity rather than being silently overwritten. The Classic editor can still edit it. Diagnostic questions use the existing dedicated diagnostic editor. Visualisation activity opens the classic diagram gallery; use Back to lesson when finished. Exposition steps can be split into successive questions/slides; no new incremental reveal system is included.
- New generated slides use a clean vector background, with soft off-white by default. Font & background sets the lesson's typeface, line spacing, pastel background or optional template backgrounds. Use Aa in Teach mode to adjust appearance. Original backgrounds remain unless replacement is selected. White-background printing is optional for generated slides. Font selection and text spacing may reflow text within existing block bounds; review imported slides.
- Lexend is the default font **choice**, not an included font asset. Installed Lexend or Lexend Deca is used when available, otherwise Arial. OpenDyslexic is also optional. In Font & background → Use a local font file, load a font you own for the current browser session. To make a font available on your own hosted website, obtain it independently from its official source, add it under `fonts/` and uncomment the matching declaration in `fonts-local.css` (adjust the filename and font weight to the actual file). No external font service is called. Loaded web fonts may fall back during SVG raster export; verify your printed or exported preview. Mathematical notation uses the existing MathJax renderer.
- No application server, new external services, or pupil-data storage. Save files explicitly. Local preferences store settings only.

## Verification and limitations

Tested in isolated Chromium with local scripts injected into the page (the environment blocks loopback HTTP hosting): multi-property variation, shape switching, rotation, radius/diameter, reuse, comparison prompt, stage reordering and duplication, reopening structured JSON, legacy slide display and Classic editor, diagnostic insertion, exposition with LaTeX, teaching navigation, both panel focus controls, quick timer, appearance changes during Teach, two-copy print preview and creation of one-slide PDF/PPTX blobs. JavaScript syntax checks and archive integrity checks passed. Full regression, actual GitHub Pages deployment, Safari/Chromebook hardware, wake-lock behaviour, real printer output and font availability on the user's device have not been verified. Keep 1.1.1 as a fallback until classroom testing is complete.

---

# Emmy 1.1.1 — Example-first design

- **Questions → Design examples:** start with one example, select its card, then Develop selected. Change any numerical field independently; reorder or remove cards and optionally reveal answers. Rectangle, parallelogram, triangle and trapezium can interchange, retaining the lower base and perpendicular height. Converting to a trapezium initially gives a top base of half the lower base (editable). Circle radius/diameter/reverse representations retain the underlying radius when switched. Rotation is available for supported planar diagrams and does not change their numerical answer. Repeat with increments is optional, including independent increments and rotation steps. Presentation and timer settings are under Presentation options. Existing catalogue topics remain available, with the first parameterisation used by default; Classic batch builder retains the older rule selection.
- **Develop slide:** in Build, select an existing slide and use the button next to Duplicate slide. Choose a diagram if there are several, then develop copies, leaving the original untouched. The paired model and other panels are kept. The original layout is retained for native diagrams; linked answers update and recognised area prompts/scaffolds adapt. Check custom wording, unlinked answers, labels and scaffolds manually. Recognised recipe-based and new structured non-diagram questions are also supported; arbitrary text, screenshots and static images cannot be varied mathematically. New slides go immediately after the original in its stage. If that stage has sequence-regeneration metadata, confirm before adding independent variations: existing slides and planning notes are retained but the whole-stage regenerate option is removed. Older saved batch sequences can still be edited through their classic builder. Teach's existing quick Another shortcut remains unchanged.
- New example-first stages save their structured examples with the lesson JSON and can be reopened in Edit sequence. Rebuilding a stage replaces its generated slides after confirmation. No new network or storage requirement.
- Install over 1.1: replace index.html, app.js, workspace.js, style.css and README.md; add develop.js. Header reads v1.1.1 web. Back up JSON and the repository first. Keep private school templates outside the public repository.
- Tested in isolated Chromium: individual multi-field edits, shape changes, rotation, circle representation and reverse, bulk algebra generation, sequence reopen and JSON roundtrip, insertion from an existing paired slide with original unchanged and recalculated answer, entering Teach. Browser-specific rendering, full regression, deployment and school hardware are not verified. Compare/worksheet layout concepts are not added in this release.

---

# Emmy 1.0.3 — Presentations made for maths teachers

## 1.0.3 — measurements on folded nets

- Live nets now show actual side lengths beside visible edges during folding and rotation, using leader lines and collision-aware placement. One representative edge per distinct length is labelled; non-integer calculated lengths are marked approximately. All key lengths mode (default for existing and new live nets with labels enabled) also includes a dimension summary below the solid, including perpendicular cross-section height or pyramid slant height where applicable. The summary retains dimensions even when an edge is hidden or foreshortened. Visible edges only suppresses that summary; Off suppresses folded measurements. Flat net face labels remain unchanged when Show measurements is enabled.
- Choose a mode in Diagram → 3D nets → Folded measurements (or Edit net), or in Visualise. Teach mode has a contextual Show / Hide measurements button for live nets on the current slide. Its changes are temporary and persist during the teaching session; the initial saved configuration is unchanged. Previously saved live nets receive the new labels automatically in Teach mode; edit and save a net to regenerate its existing static print/export snapshot. Previously inserted static images must be reinserted as live nets to animate.
- Update from 1.0.2: replace index.html, explore.html, explore.js, nets.js, net-teach.js and README.md. No new storage or network requests. Existing lessons remain compatible.
- Validation: isolated Chromium checks of all eight solids across 720 sampled combinations of folding and rotation, checking that displayed edge labels correspond to geometric lengths and that label modes are respected. Reviewed the default folded layouts and retested live net insertion, folding, hide/show, navigation, split lock and Christmas settings. Extreme sizes and all viewing angles are not exhaustively tested; a larger net block improves label readability. Real hosting, classroom hardware and export regression testing remain outstanding.

## 1.0.2 — split locks, live folding nets and festive theme

- **Compound diagram split lock:** select a compound diagram and untick **Allow split animation in Teach mode** in Properties. It remains joined when other compound shapes split. Existing diagrams default to enabled; duplicates inherit the setting. If all visible compound diagrams are locked, the split button is hidden. This is a per-diagram setting, not an automatic pedagogical choice.
- **Live nets:** choose Diagram → 3D nets, or open Visualise from Create, select 3D shapes & nets and choose Add live net to slide. Add static image is still available in Visualise. Set the solid, dimensions, labels and initial fold; select the inserted net and choose Edit net to change it. Cube, cuboid, triangular, trapezium, parallelogram, pentagonal and hexagonal prisms, and square-based pyramid are supported. Face labels are visible on the flat net, with b/h denoting base and perpendicular face height (on a pyramid the triangular face height is the slant height). Face dimensions are in cm; approximated lengths are marked ≈. Inspect the labels before teaching; a narrow block may require resizing.
- **Teach:** Fold net / Unfold net animates all visible live nets over 1.4 seconds. Rotate 3D lets you drag a folded or partly folded net, like other 3D solids. The temporary pose persists when navigating and resets when leaving Teach; saved JSON contains the initial pose and a portable PNG snapshot. Print and PowerPoint/PDF exports use that snapshot, not the current teaching pose. Previously imported static PNGs cannot fold; reinsert as live nets. The net block uses the existing image format, so older versions can display its snapshot. No extra storage or network access.
- **Christmas:** Settings → Seasonal theme → Christmas. Dramatic multicoloured glowing bulbs on curved wires, cranberry and evergreen interface, gold trim, 20-second snowfall with varied flakes every 20–60 minutes while visible, and a rare Santa sleigh during a flurry. Off removes the decorations. Reduced motion disables twinkling, snow and sleigh. Decorations do not intercept clicks and are not exported/printed. Lights also follow the fullscreen element. Theme preferences are local.
- **Install from 1.0.1:** save lessons, back up the repository and extract the update at the repository root. The update includes index.html, app.js, style.css, explore.html, explore.js, explore.css, seasonal.js, decompose.js, release.js, nets.js, net-teach.js and README.md. The Create header should read v1.0.2 web. Or use the complete ZIP. Old sections below describe earlier releases.
- **Validation:** isolated Chromium checks covered per-diagram lock, direct net insertion, flat/folded geometry and animation, navigation, JSON metadata and snapshot preservation, theme settings and Visualise rendering. Full deployment, actual school hardware, complete export regression and real cross-tab transfer remain to be checked. Cylinders/cones are not foldable nets in this version. Extreme label layouts may need adjustment.

## 1.0.1 — split compound shapes in Teach mode

- Open a slide with a native, editable compound diagram. Tap **Split shapes** in the presentation toolbar to animate the components apart; tap **Rejoin shapes** to restore the original diagram. All visible compound diagrams on the current slide split together. No additional button on other slides.
- All 18 templates are supported. Additive templates separate into non-overlapping components, with separate colours and dimension labels. L- and U-shapes retain the given overall measurements and mark derived dimensions with question marks, rather than calculating them for pupils. Subtraction templates display the whole rectangle or square and a separate, dashed orange piece to subtract; the piece is not another additive region. Unknown letter labels remain hidden as letters.
- The animation is approximately 850 ms and respects reduced-motion preferences. It stays within the existing diagram block, so the rest of the slide does not move. The diagram may scale to fit the separated parts. Existing handwritten ink remains on its original slide coordinates; rejoin before writing over the original outline if necessary. The split state is temporary, survives navigation during the current Teach session, and resets on exiting/re-entering Teach. Saved JSON, printouts and exports retain the assembled diagram. No new storage or network access.
- Update from 1.0: replace index.html, app.js, compound.js and README.md, and add decompose.js. The Create header should read v1.0.1 web. The complete ZIP can also replace the site after backing up. Visualise remains unchanged.
- Validation: checked JavaScript syntax; compared sampled SVG path areas of the separated components (subtracting cut-outs) with the calculated area of each of the 18 default templates in isolated Chromium. Visually reviewed all default separated templates. Tested animation, rejoining, unknown labels, switching to pen, navigation and state restoration. No page errors in these checks. Extreme dimensions and every rotation have not been exhaustively tested; small diagram blocks may make labels less readable. Actual GitHub deployment and classroom hardware have not been tested.

## What's new

- **Diagnostic questions:** 59 original templates (472 numerical variants), across number, algebra, ratio, geometry, probability and statistics. Search the topic list; edit all choices and misconception explanations before adding. One correct option is marked; actual pupil reasoning must still be elicited. Variants are not empirically validated; review before teaching.
- **Diagram → Compound shapes:** all 18 editable diagrams remain available under the diagram library, with a back button. Existing diagram blocks and lesson files still work.
- **Create and Visualise:** open Visualise from the slide and panel you want to use. Configure any of its eight tools, including flat or partly folded nets, and click Add to slide. A static PNG of the currently displayed diagram is transferred directly to the original slide/panel, even if you subsequently select another slide. Hide any revealed answer first if it should not be shown. Return to your original Create tab. Insertions are ordinary resizable images embedded in lesson JSON and exports, not interactive objects; use Visualise for animation and manipulation. If the connection fails or Visualise was opened independently, download the diagram and paste/upload it. Opening Visualise again from Create starts a fresh connection. The transfer uses an ephemeral, same-origin BroadcastChannel; it does not upload images or store them in browser storage. Keep both tabs open. A random connection token and slide number are included in the Visualise URL, not lesson content.
- **Clean public templates:** removed the E mark from the activity headers. No school-specific or previously embedded templates were altered. Use Templates → Use Emmy for all layouts on a backed-up existing lesson if you want to update its backgrounds.
- **Printing:** 5 mm A4 margins rather than 10 mm. Two copies on portrait A4 are each up to 200 mm wide instead of 190 mm; one copy on landscape A4 is up to 287 mm wide. Same proportions, hidden answers off by default, dashed cutting line. Choose A4, matching orientation, 100% scale and disable browser headers/footers; physical printer margins may require fit-to-page.
- **Settings → Seasonal theme:** off by default. Christmas adds a subtle row of lights, with a roughly 12-second snow flurry after a random 20–60 minute interval while the page is visible. Reduced-motion preference suppresses snow. Decorations are outside the slide, ignore pointer input and are excluded from printed/exported slides. Preferences are local only. Wandering animals are deferred.

## Install

Back up the site and save open lessons. Extract the complete ZIP at the GitHub Pages repository root (not into a nested directory), or extract the update ZIP over v0.22. Commit all changed/new files, including templates and new release.js / seasonal.js, and hard refresh after publication. The editor should show **v1.0 web**. The Visualise page retains its existing filename `explore.html` to preserve bookmarks. Private school template packs should remain outside the public repository.

## Validation and limits

JavaScript syntax checks and isolated Chromium tests: all 472 variants have four distinct answer strings, one marked correct answer and explanations; topic search and insertion; gallery navigation; seasonal switch; snapshot generation and simulated transfer for all eight visualisers and a flat net; one-page A4 PDF in both print modes. Real cross-tab messaging, the full deployed CSP, actual printers and classroom hardware were not tested because navigation is blocked in this test environment. This is not an exhaustive mathematical audit or complete regression test of all earlier features. No accounts, backend or lesson persistence added. Keep backups of lesson JSON.

---

# Emmy v0.22 — built-in slide design refresh

All 11 public background PNGs are refreshed (Blank remains plain white). Slim activity headers, lavender and mint accents, clearer paired panels and a coordinated Do Now grid. All backgrounds are 1920 × 1080 and retain the existing 960 × 540 logical layout and content positions. Existing school backgrounds and saved JSON backgrounds are not changed automatically. To opt into the new appearance for an old lesson, open Templates and choose Use Emmy for all layouts, or restore one activity individually. This replaces embedded backgrounds in the current lesson only, after confirmation; save a backup first.

Update from v0.21: extract the update archive into the website root, replacing `index.html`, `explore.html`, `app.js`, `README.md` and the PNGs inside `templates/`. The complete archive includes all v0.21 functionality.

# Emmy v0.21 — Compound area

## v0.21: Compound area

In Create, select the target slide/panel and click **Compound area** in Add content. Choose from 18 editable combinations (L, T and U shapes, offset rectangles, rectangle + square, triangle roofs, square + triangle, trapezium and parallelogram roofs, two triangles, semicircle and capsule, variable-angle sector, circular cut-outs, semicircle notch and quarter-circle cut-out). The selected diagram is a normal diagram block, not a raster image. Double-click to reopen Properties. Change the dimensions, unit, fill, orientation and optional decomposition lines. The shape and calculation update together. Add a hidden answer in Properties; Magic Duplicate varies one dimension and recalculates linked answers, rejecting invalid dimensions.

Curved areas are expressed in terms of π where possible, with an approximate decimal. The default answer is shaded area, not perimeter. Letters may replace numerical measurements; as in other diagrams, this changes the linked answer to the unknown measurement(s). Reverse-question heading generation is not implemented for compound shapes. The templates constrain shape dimensions to prevent overlaps and invalid cut-outs; this is not an unrestricted freeform shape editor. Extreme aspect ratios or closely spaced labels may require manual adjustment.

Update from v0.20: replace `index.html`, `explore.html`, `app.js`, `toolkit.js`, `README.md` and add `compound.js`. The complete ZIP can also be extracted at the repository root. Save open lessons and retain a backup. Existing lesson format remains version 1; new compound diagrams require v0.21.

Validation: all 18 default templates rendered and their calculated areas were compared with independently computed polygon/arc outline areas (sampled curves). Isolated Chromium tests checked insertion, editing, invalid dimensions, hidden-answer updating, decomposition toggle and Magic Duplicate. This is not exhaustive parameter, export, deployed-site or school-hardware testing. No new network calls or storage are introduced.


**Presentations made for maths teachers.**

This release builds directly on v0.16 (the classroom usability release). It retains all of those features, including carry working, the visualiser camera, minute timers, symbols, double-click editing, image paste and narrow-screen layout.

## Install

1. Save any open lesson to JSON and back up the existing GitHub Pages site.
2. Extract the full ZIP and copy its contents to the existing site's root (not a nested directory). Commit together. Keep `.nojekyll`, `templates/` and `vendor/` in place. Alternatively, from v0.16 only, extract the update ZIP over the root.
3. Wait for GitHub Pages to publish and hard-refresh. Create is still `index.html`; the new Explore mode is `explore.html`. The editor header reads **v0.21 web**.
4. Keep school template packs and lesson JSON private; only public generic assets are included in this release.

## Two modes

- **Create** is the existing lesson builder; all lessons open as before.
- **Explore** opens in a separate browser tab, leaving the original lesson intact. The latest v4 visualisation suite was incorporated, including areas, angles, number line, fraction wall, graphs, solids and nets, visual proofs and graph transformations. It uses the same brand and reads the saved accent colour on opening. Use the original Create tab to return to a lesson; the Create link in Explore opens a fresh editor tab.
- Download diagram exports a static PNG of the current diagram, as displayed, not the separate answer panel. Import the PNG with Upload or copy it from your computer into Create. Live interactive visualisations are not embedded in slide JSON yet, and the two modes do not share annotation or timer state.

## Teacher-led variation

Open **Variation sequence** in Question tools. Choose a GCSE domain, topic, variation focus, exact comma-separated values (2–8) and any fixed parameters. Press Build preview. Review the question, diagram, hidden answer and scaffold. Edit wording, answer and scaffold, reorder or remove examples, then choose the layout and insert the approved sequence. The first example becomes the fixed model in the paired layout. The teacher chooses the sequence and scaffolding; the tool does not make curriculum or pedagogy decisions.

108 focus rules, 82 distinct topic labels, across Number, Algebra, Ratio and proportion, Geometry and measures, Probability and Statistics. Some entries retain an original prebuilt sequence rather than allowing arbitrary parameter values. This is an expanded GCSE-oriented catalogue, not a complete audited exam-board specification map. No automated AI calls. The original Quick examples and Magic Duplicate remain available.

Edited answers are detached from their source diagram so manual choices aren't overwritten. Review any wording/answer edits together. New parameterised examples have no legacy live-recipe metadata, so live Another is not available for most text-only new sequences; linked diagram duplication works where the existing diagram-based rules allow it. Scaffold checkboxes apply to non-starter layouts; Do Now grids omit scaffolds. New variation sequences are editable ordinary slides, not permanently linked sequences.

## Bar models

The diagram library includes part–whole, comparison and equal-parts bars. Values control proportional lengths or equal partitions. Use the normal diagram properties to change numbers, hide supported values behind letters and add hidden answers. These are basic one- or two-row models; arbitrary multi-segment ratio models are not yet supported.

## Testing and limitations

Isolated Chromium: all 108 rule baseline configurations produced a question/answer; checked editing, reordering and inserting a variation sequence, the three bar model answers/renderers, settings, entering/exiting Teach, all eight Explore tabs and PNG export. This is not a complete mathematical proof of every user-entered combination, nor a full regression test of all v0.16 features. Actual GitHub Pages deployment, school browser restrictions, hardware and native clipboard/camera require classroom testing. No new accounts, remote APIs or persistence for lessons. Preferences remain local. Downloaded lessons and diagrams are ordinary unencrypted local files.

---

## Previous version notes (v0.16 and earlier)

# emmy v0.16 web — classroom usability update

This is based on the released v0.15 web build. The larger Create/Explore integration and intelligent-variation expansion are not part of this classroom patch.

## Upgrade an existing v0.15 GitHub Pages installation

1. Save your open lesson JSON and keep a backup of your current site.
2. Replace `index.html`, `app.js`, `style.css` and `README.md` from the update-only archive, together in one commit. If coming from a different version, use the full archive. Keep `.nojekyll`, `templates` and `vendor` in the repository root.
3. After Pages deploys, hard-refresh (Ctrl+Shift+R on Chromebook, Cmd+Shift+R on Mac). Check the header reads **v0.16 web**.
4. Open existing lesson JSON as usual. No new dependencies or server required.

## Classroom changes

- **We do working:** when advancing between paired slides with identical visible left panels and matching backgrounds, left-panel handwriting copies automatically if the next left panel has no ink. The You do side does not carry over. Use Carry working for a deliberate manual copy when the questions differ. Undo removes inherited working. Each slide retains its own copy; later changes do not retroactively update earlier slides. Ink is session-only and cleared on exiting Teach mode, not included in JSON or exports.
- **Camera:** in Teach mode tap Camera, allow camera permission, and choose your USB visualiser from the list if more than one camera is available. The browser chooses its default camera initially. Back to slide stops every video track; slide navigation and exiting Teach also stop it. The timer continues while the camera is open. No microphone access, recording, upload or storage. HTTPS (GitHub Pages) or localhost and school browser permission are required. Check that the camera is directed at the intended paper/work, not pupils.
- **Timer:** choose seconds or minutes, use ±30 seconds or ±1 minute, and a 10-minute preset. The slide timer in Properties also accepts minutes. Running countdown remains in seconds internally; +30s still available.
- **Editing:** double-click or double-tap a block to open its properties; text is focused for editing. Add Text immediately opens its editor. Select characters in text and use xⁿ for supported superscript characters, or use the provided Unicode symbols (², ³, π, √, ×, ÷ etc.). These are ordinary text characters, not arbitrary rich-text formatting.
- **Clipboard:** Ctrl/Command+V accepts image files offered by the browser clipboard event. Selected image blocks can be copied using Ctrl/Command+C on a supported secure browser. Click the slide canvas before pasting; normal text paste still works. School clipboard restrictions may require Upload as a fallback.
- **Layout:** Duplicate slide is labelled explicitly and accessible above the thumbnail list and canvas. Content insertion and question generation are grouped. On screens up to 1200px, properties open in a closable drawer, preserving a wide slide preview. The thumbnail list has its own scroll area, and selection is automatically scrolled into view.
- **Settings:** the button now opens accent colour, timer sound and volume settings, with a sound preview. Only these preferences are stored locally.

## Testing and limitations

JavaScript syntax checked. Isolated Chromium checks exercised settings, text symbols, double-click editing, left-only carry-over and Undo, minute timer, synthetic image paste, camera opening/closing using a simulated local stream, and a 50-slide lesson at 850px viewport width. Hosted navigation is blocked in the test environment; real camera permissions, USB visualiser compatibility, native clipboard and school touchscreen behaviour need a classroom test. No independent security audit.

The publishable archive includes generic template images only. Do not upload private school template packs, lesson JSON, screenshots, or pupil information to the public repository.

## Earlier documentation

The following describes earlier releases; use the upgrade instructions above for this version.

# emmy · v0.13 web

A browser-only edition of emmy v0.6 for static hosting, including GitHub Pages. No Python, Node build step, account, API, database or third-party CDN. The school-specific template images are **not** included in this publishable directory. The default backgrounds are generic and original.

## Publish with GitHub Pages

1. Unzip `emmy-web-v013.zip`. Create a new public repository called `emmy` on https://github.com/new (or a different name if you prefer).
2. Upload **the contents** of the `emmy-web` folder to the repository root, including the `templates` and `vendor` directories and `.nojekyll`. `index.html` should be in the root, not inside an extra folder. On macOS, Cmd+Shift+. toggles hidden files in Finder. Alternatively, add an empty `.nojekyll` file using GitHub's Create new file option.
3. Commit the files to `main`. Open Settings → Pages. Under Build and deployment, choose Deploy from a branch, select `main` and `/(root)`, and Save. GitHub will display the published address once deployment succeeds, typically `https://YOUR-USERNAME.github.io/emmy/`.
4. Open that address in Chrome. Check that the header says `emmy` and `v0.13 web`.

GitHub's official instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

Never commit or upload the separate private school template pack, booklets, screenshots or lesson JSONs to the public repository. Only upload the contents of this ZIP. Check school policies for website access and storage of teaching materials. The website code is public; imported files are processed in your browser, not sent to an application server. Use trusted copies of the application and projects.

## Upgrade an existing GitHub Pages site

Replace `index.html`, `app.js`, `style.css`, and `README.md` in your existing v0.12 repository. Commit together, wait for Pages deployment, then hard refresh (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows). The header should read v0.13 web. If upgrading from an earlier release, upload the entire ZIP contents instead. Existing JSON lessons remain compatible.

## New in v0.13

- The drawing palette floats just above the presentation controls, over the bottom of the slide, rather than taking up layout space. The slide and annotation coordinates remain unchanged when opening or closing it. The Undo slot is reserved to avoid toolbar reflow. Tap Done to hide the palette.
- Circle diagrams have a **Measurement shown** selector: Radius or Diameter. Switching preserves the physical size; e.g. radius 5 cm becomes diameter 10 cm. Enter the selected measurement directly. The line runs from the centre to the edge for radius, or across the circle through its centre for diameter. The stored parameter remains radius, so area calculations, linked answers, rotation, duplicates and old JSON files remain compatible. Magic Duplicate increments the displayed measurement. Older versions may display a radius instead of the selected diameter.
- No new storage or network requests. Existing lessons remain compatible.

## New in v0.12

- Tap **Pen** in Teach mode to open a separate compact drawing row. Choose Pen, Highlighter or Erase. Five preset colours and three stroke widths are available for both pen and translucent highlighter; each tool remembers its own selection during the page session. The default pen is blue, and highlighter yellow. Existing strokes retain their original style.
- **Undo** is labelled and available whenever drawing history exists, even after tapping Done. It reverses pen strokes, highlighter strokes and whole-stroke erasing, up to 40 actions per slide or diagnostic explanation. History remains when moving between slides within Teach mode. Drawing options close when leaving drawing mode; normal clicking, timer and 3D controls remain available.
- Annotations and ink preferences are temporary, not exported or stored in JSON; no additional network requests or persistent storage.

## New in v0.11

- Tap **Pen** to write directly on a slide using a finger, stylus or mouse. The button becomes **Done**; Erase (whole strokes) and Undo appear only while drawing. Tap Done to return to normal clicking, including hyperlinks and 3D rotation. Timer and navigation controls remain available throughout.
- Blue ink remains on each slide as you navigate within the same teaching session. Diagnostic explanation screens have separate ink. Live Magic Duplicate copies strokes entirely within the left panel of a paired slide, not the pupil's old working. Drawing mode resets on navigation.
- Ink is session-only: it is not included in JSON or exports and is cleared when exiting Teach mode. No new persistence or network requests have been introduced.

## New in v0.10

- The logo and favicon are now a single centred lowercase e, with no sparkle. The wordmark remains `emmy` without a tagline or full stop.
- Tap Timer, then −30 or +30 to select a duration without a keyboard; tap Start. The seconds field remains editable for exact timings. The popup does not automatically focus the number field, so it will not deliberately summon a touchscreen keyboard.
- While counting down or paused, +30s adds 30 seconds to the remaining time (up to an hour total). A paused timer stays paused. Pause/Resume and Stop remain available; the extra button is hidden when idle or complete. The perimeter recalculates its progress against the extended duration. Larger touch targets in Teach mode.
- Existing JSON lessons, presets and browser storage behaviour are unchanged.

## New in v0.9

- A compact presentation bar with previous/next, slide counter, Timer, fullscreen and Exit. Answers, Explain, Another and Rotate 3D appear only when relevant.
- Timer opens one duration field (seconds) and Start. While running, its button becomes Pause or Resume; Stop is only shown while the timer is visible. Perimeter animation, end jingle and existing slide presets (automatic on entry) remain. A manually started timer is not written into the project.
- Pen, eraser, colours, clear/undo ink, blank board and hide-slide controls have been removed from Teach mode. Use your whiteboard's native annotation tools. Links work without a pen mode to switch off. Nothing changes in the editor or saved lesson format.

## New in v0.8

- **Link**: add a display label and an HTTP(S) URL, or select an existing text block and enter a website link in Properties. In Teach mode, turn Rotate 3D off (if active) and click the link. It opens a new tab without passing a referrer. Browser or school restrictions may prevent opening some websites; leave fullscreen if necessary. Links are saved in JSON and included as hyperlink regions in PowerPoint and PDF. Teacher notes remain plain text. Links are not fetched or previewed by emmy.
- **Diagnostic question**: thirteen original topic recipes, eight variants each, four answer choices and a reason for every choice. Edit the question, choices, reasons and correct letter, or choose Write my own. Rotate answer positions. The default is a 20-second timer. Reveal answers shows the correct answer; Explain choices opens the debrief. Go back to the question with Back to question. Use Edit diagnostic on the slide to change answers and explanations together; it rebuilds the layout and notes. If you manually edit the individual slide blocks or the diagram, verify and update the diagnostic's answers and explanations before teaching. Custom questions are text-only in the builder, but images may be added using the usual slide editor. Do not treat any distractor as definitive evidence of a misconception; ask for reasoning. The recipes are not copied from Diagnostic Questions or formally validated. Spot the mistake and the older three-option quick checks remain available.

## Privacy and school use

The app has no account, analytics, database or lesson upload endpoint. Questions, images, notes, diagnostics, imported templates, live rotation and teaching ink are kept in tab memory. JSON, PDF and PowerPoint are generated locally and downloaded. Only appearance and audio preferences are written to localStorage (key `maths-studio-preferences`); the site does not retain lesson files there. Files you put on Google Drive or another storage service follow that service's and your school's policies. GitHub Pages receives ordinary asset requests and logs visitor IP addresses for security (https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). External links open external sites, which have their own privacy practices. The site's Content Security Policy restricts scripts and fetches to the site's own origin, blocks external frames and external images, and permits embedded image data. This is defence in depth, not a security audit. The school browser, network and operating system may retain history, downloads or logs. Avoid pupil-identifiable information, only use approved storage and resources, and keep private lesson JSON/template packs out of the repository. Anyone who can access a lesson JSON can read its content, including hidden answers and notes; it is not encrypted. Do not distribute teacher copies to pupils.

## Prepare and teach

- Open / New → New lesson, or Open JSON for an existing `.maths.json` project.
- Templates → choose the separate private `emmy-school-templates-private.json` → Apply template pack → confirm. This replaces the backgrounds included in that pack. For old lessons with other custom backgrounds, keep them or individually apply the appropriate school images instead. New lessons created in the same tab inherit the active templates.
- You can also upload individual blank 16:9 PNG/JPG/WebP backgrounds using Templates. Direct PDF/PPTX template conversion remains in the desktop version; export a blank slide as an image first.
- Save JSON downloads the editable lesson with all background images, screenshots, rendered equations, parameters, notes and timers embedded. Use school-approved Drive or other permitted storage to transfer that file. On another computer, just Open JSON. There is no automatic lesson saving; save again after changes or live generated questions. Reload/closing the tab discards unsaved work. The browser may prompt before discarding, but do not rely on it. Downloaded images are base64 encoded and increase JSON file size. Very large lessons may need splitting; imports are limited to 100 MB.
- Existing v0.6 and earlier projects can be opened. Legacy built-in backgrounds were not embedded, so apply the private pack after opening an old lesson if necessary; then Save JSON. Custom embedded backgrounds, screenshots and equations remain in the project. The web edition's JSON format remains version 1.
- Teach mode: a compact timer with jingles, contextual answer reveal, live Magic Duplicate and Rotate 3D. Live rotations remain session-only. Tap Pen to annotate, Done to return to clicking. The blank-board feature remains removed.
- Export → PowerPoint or PDF creates static raster slides locally; PPTX notes are editable. The project JSON remains the editable source.
- Appearance preferences may be stored in local browser settings; lesson content is held in the tab until downloaded, not in browser storage or on a server. No cross-device sync is provided. Keep a PowerPoint/PDF backup for teaching.

## Local preview (optional)

From this directory on your Mac run `python3 -m http.server 8080 --bind 127.0.0.1`, then visit http://127.0.0.1:8080. Stop with Ctrl+C. No pip install needed. Don't open index.html directly using file:// (browser file restrictions can interfere with asset loading). This edition doesn't include a Mac launcher.

## Technical notes

`app.js`, `toolkit.js` and `teaching.js` retain the visual editor, generators and classroom tools. `web-engine.js` replaces backend equation and export functionality with locally bundled MathJax and PptxGenJS, plus a JPEG-backed PDF writer. All site references are relative, for repository subpath hosting. PNG/JPEG/WebP lesson assets are embedded data URLs. Vendor licences are included in `vendor/`.

Tested in isolated Chromium with the actual JavaScript and bundled libraries: private template pack, equation rendering, image file import, JSON download and re-opening in a fresh page, PowerPoint and PDF creation and Teach mode. Output files were checked for valid slide/notes entries and PDF page structure. Normal navigation to a hosted URL was blocked in the test environment; static asset loading was simulated for isolated testing. GitHub deployment, clipboard permission behaviour, school network access, and classroom touchscreen/audio require real-world testing. This is a beta. No website has been published on your behalf.

## v0.8 test notes

JavaScript syntax checks and isolated Chromium tests passed for the new diagnostics editor, answer reveal and debrief, link-opening handler (intercepted), MathJax rendering, JSON download, and PDF/PPTX export. Exported PDF link annotations and PowerPoint hyperlink relationships were inspected. All 104 variants had four distinct answer strings and one marked correct choice. The simulated test used local assets and did not test the new CSP under real HTTP hosting; school network, browser navigation, popup restrictions, touch input and actual deployed-site behaviour remain unverified.

## v0.10 test notes

JavaScript syntax checks and isolated Chromium touch-emulation tests passed for duration adjustment, no automatic input focus, starting, pausing, extending a paused/running timer, resuming, completion and stopping. Regression checks passed for contextual controls, preset timers, live duplication, diagnostic reveals, 3D dragging and link clicks (intercepted). Actual hosted pages, physical touchscreens and audio output were not tested.

## v0.11 test notes

JavaScript syntax and isolated Chromium touch-emulation tests passed for drawing strokes, erase and undo, retaining ink through navigation and reveal, separate debrief ink, copying left-panel ink during live duplication, returning to click mode, timer controls, and 3D rotation and link handling. The test used simulated touchscreen input and intercepted external navigation. Actual whiteboard hardware, hosted GitHub Pages and audible sound output were not tested. The pen uses a fixed blue colour and the eraser removes whole strokes; no change to lesson storage or exports.

## v0.14 — classroom layout, prime factors and printing

- Drawing controls are inline in the main presentation bar, replacing timer/answer/rotation controls while drawing. Tap Done to return; a running timer continues. Narrow displays can horizontally scroll the tool choices. Undo remains available after Done. No palette overlaps the slide or changes its size.
- Diagram → Prime-factor Venn diagram: enter two whole numbers from 2 to 10,000. Common prime factors (including multiplicities) occupy the intersection. The Properties answer shows HCF and LCM. Untick Show prime factors for a blank modelling diagram. The usual frequency Venn is unchanged. Magic Duplicate can vary either integer.
- Print slide: select a slide, click Print slide and choose one copy (A4 landscape) or two identical copies (A4 portrait, cut line). Hidden answers are excluded by default. Use the browser print dialog or Save as PDF. If the printer overrides the page layout, manually choose the indicated A4 orientation, scale 100% and disable headers/footers.
- Update index.html, app.js, toolkit.js, style.css and README.md. Existing projects remain compatible. No new network calls or storage.

## v0.15 — unknown measurements and reverse questions
Select a diagram, tick **Use letter** beneath a supported measurement, and optionally change the letter. The number remains editable and drives the geometry. For area and volume figures with one unknown, **Make reverse question** creates or replaces the question heading with the calculated area/volume and adds or updates a hidden answer. Check the wording and any existing scaffolds before teaching. Editing the linked question manually detaches it from automatic updates. Magic Duplicate recalculates linked givens and answers; rotation does not change them. Letters also work on labelled Venn regions, pie frequencies, prime Venn headings and probability tree branches. Graph scales, unlabeled graph parameters and derived distractor lengths are not covered. Older projects remain compatible. No new dependencies or storage changes.

Validation: inspected a four-slide design preview, checked default and embedded background selection, cancel/confirm reset-all, portable JSON embedding of all 11 backgrounds, and 1920 × 1080 slide rasterisation in isolated Chromium with locally supplied image bytes. Deployed website, actual classroom hardware and full export regression tests were not run.

## v1.0.4 — Focus mode

In Teach mode on a We do / You do slide, tap the expand button in the upper-right of either half. The chosen half is magnified by 1.5× without stretching its geometry. The upper/lower arrow buttons move between overlapping portions of the panel; Fit shows the entire half at its original scale. Both restores the original slide. Switch directly to the other half using the side button. Focus controls work while the pen is active. Escape returns to Both before leaving Teach mode.

Ink remains in canonical 960×540 slide coordinates, including when written in the zoomed view. New strokes have their width adjusted for zoom so working scales down when returning to Both. Undo and erasing retain the existing per-slide history; a stroke crossing the divider remains a single erasable stroke. The timer continues and live net/compound controls act on the focused panel only. Navigation starts each new slide in Both view. Existing carry-forward and live-duplicate behaviour is unchanged. Focus is session-only; saved lessons and exports use the original layout. Content manually positioned outside its assigned panel may be clipped in Focus mode.

Validation: JavaScript syntax checks and isolated Chromium interaction tests for both halves, coordinate mapping, drawing, returning to Both, panning, Fit, erasing and Undo. Local HTTP navigation was blocked by the test environment; scripts were loaded into an isolated page instead. Actual classroom touch hardware, GitHub hosting, full export and prior-feature regression tests remain unverified. The zoom transition is immediate to keep pen input aligned.

## 1.0.5 — Classroom reliability
- Focus uses a shared clipped group transformation for slide and session ink, rather than a nested viewport. Both panels retain their original layout when not focused. Magnification is 1.4×; drag vertically in click mode or use the arrow controls to pan. Fit shows the whole panel. Ink, undo and original slide coordinates are retained. Existing content outside its assigned panel can still be clipped. The precise cause of the classroom-specific blank screen has not been reproduced on the actual device.
- New manually created slides automatically arrange added content inside their assigned panel; text edits reflow it. Auto layout rearranges an existing slide with confirmation and enables automatic arrangement. A manual block move or resize disables automatic arrangement. Generated sequences and old lessons retain their original layout unless explicitly rearranged. This is a first pass at content-first layout, not a full typesetting engine; crowded slides may still need simplification.
- Select an ordinary diagram, then drag its individual text labels. Reset label positions restores the defaults. Numeric offsets are saved in JSON, copied on duplication and rendered into normal slide snapshots. Label offsets belong to the joined diagram, not the animated compound decomposition or live net renderer. Changing diagram type resets offsets. Large offsets may need manual correction, especially after changing the geometry.
- Teach mode requests the Screen Wake Lock API and reacquires it on returning to the visible tab; exiting releases it. Requires browser/OS support, a secure context and permission. Managed school devices may deny it; it does not defeat lock policies or guarantee that the physical projector stays powered.
- Larger high-contrast countdown in the existing navigation bar, visible during drawing, and stronger perimeter progress. Amber near the end and green on completion. Whiteboards slides (including diagnostics) offer direct 20-second, 1-minute and 2-minute start buttons; these replace any existing countdown. Existing timer menu, extensions, sounds and automatic slide durations remain.
- Isolated Chromium checks (1280×800 and 1024×768 touch-emulated) passed for both focus panels, ink, return to Both, drag-to-pan, draggable diagram labels, automatic layout, and all three quick timers. Wake-lock acquisition/release tested with a mock, not real screen power management. Background images embedded for visual tests. Actual school browser, hosted deployment, native touchscreen, full regression and export tests remain outstanding.

## Emmy 1.1 — Plan · Build · Teach
- Plan: optional objectives, prior knowledge, misconceptions, assessment, stage notes/timing and reflection. Move entire stages; linked slides follow. Print / PDF plan uses the browser print dialogue.
- Build: Add to lesson opens the main creation menu. Questions opens the multi-batch sequence editor. Each batch has its own topic, variation, values, presentation style and timer. Change individual values before queuing, review answers, and edit/reorder queued batches. Each paired batch starts its own model. Circle reverse questions display an unknown radius and a linked given area.
- Sequence editing regenerates its entire stage after a confirmation; manual changes and slide-specific notes in the stage are replaced. Planning notes are preserved. Use the advanced tools for individual slide edits and the original generators. New content uses automatic layout; saved manual positions remain unchanged on import. Special diagnostic templates retain their dedicated semantic slots.
- Save JSON contains the lesson plan, stage groups and batch recipes along with slides; no new local storage or server is used. No school-private template pack is included.

## Emmy 2.0.6 — lesson flow

The authoring workspace now opens as a single vertical activity timeline, with the presentation preview hidden until requested. Click an activity heading to expand or collapse it. Use the plus between activities to insert at that point; the adjacent Paste button targets the same position. The Add menu groups existing activity types under Explain, Question, Discuss and Assess. Optional teaching intentions and chunk headings live inside expanded activities. No new lesson data is persisted outside the existing JSON workflow.

### Screenshots

Copy a screenshot and press Ctrl/⌘V in the authoring workspace. Outside an activity, this creates a new custom activity at the end of the lesson. Choose Use as to convert image-only questions to worked examples, mini-whiteboards, practice, starter, discussion or exposition. Paste while focused inside a supported activity to insert another question there (after the focused question, if applicable). The Paste question and Replace image buttons use the browser's clipboard permission; if it is denied, use Ctrl/⌘V instead. A paired activity uses its first question as the model and each later question as the independent example. Images are scaled locally and embedded in the lesson JSON. Clean / crop optionally crops edge percentages or whitens near-white neutral pixels; changes replace the embedded image, so retain the source screenshot if needed. Cleaning can affect pale colours. Screenshots cannot be automatically varied mathematically.

### Scaffolds

Expand Scaffold on a question card to type steps or insert Unicode mathematical symbols at the cursor. The optional LaTeX formula is typeset when you choose Apply formula; it is saved as a local embedded image and placed in the generated slide. Plain scaffolds and typeset formulas work with ordinary generated questions and screenshots; long content and four-question grids should be checked in preview for readability. The symbol picker is also available on supported prompt, vocabulary, notation and sentence-stem fields.

### Installation and checks

The cumulative update is relative to v2.0. Existing lessons and school theme files are retained. Tested with the bundled scripts in isolated Chromium: grouped menu, expansion/collapse, symbol entry, LaTeX scaffold generation, synthetic image clipboard events, adding screenshots to an activity, converting a screenshot to a whiteboard activity, crop/clean and JSON roundtrip. Browser clipboard permission prompts, deployed GitHub Pages and actual school touchscreens were not tested. Classic editor and Teach engine remain available.

### v2.0.7 — linked representations
Choose a question activity, then select one of the five new topics near the top of the Question type menu. Edit the values directly; Develop makes an editable copy, Another picks a nearby valid variation. Representation: Show immediately, Reveal in Teach, or No visual support. Teach mode has a contextual next-model-step control: overlap decimal grids (animated unless reduced motion is requested), collect algebra tiles, subtract/divide balanced equations, cancel zero pairs, or reveal the matching amount on a double number line. Reset cycles back to the starting model. Models are generated locally and saved as editable metadata plus static PNG snapshots. Print/export uses the saved starting view, not the temporary teaching steps. Decimal factors are positive tenths from 0.1 to 1.0; algebra tiles cover positive monic binomials; balances cover positive integer solutions of ax+b=c; signed counters cover addition of integers −10 to 10; double number lines cover finding an integer percentage of a positive whole amount. These are guided step-by-step representations, not free-drag manipulatives.

## 2.1 preview — teaching chunks
The default authoring view now foregrounds Retrieval, Teaching chunk and Practice. Other activities and settings remain in More tools; screenshot paste stays visible. A chunk creates editable I do, We do, You do, What if and Reset activities using the existing question engine. Choose the feature to vary and the number of initial You dos. Reset attempts to change each familiar numeric field; if a valid change is unavailable it retains that field. Review all generated examples, especially custom content, and edit as required. What if notes prompt Reflect / Expect / Check / Explain; they are planning notes, not automatic pupil-facing prompts. Add a hinge using the existing diagnostic editor, with a suggested recipe for some area and representation topics, and manually choose another recipe or write your own for other topics. Recheck is an optional ordinary slide; Teach mode does not automatically branch or skip it. Prerequisite checks are optional diagnostic slides, added before the first model. Each chunk is a contiguous group of existing stages; moving stages outside a group may split its visual grouping. School template headings may differ from Emmy's generated headings. Existing JSON, classic editor, literacy, representations, screenshot paste and export code are retained. Browser navigation was blocked in the build environment; this preview is syntax-checked, not classroom/browser validated. Retain your previous release before deploying.

## v2.1.1 — Calm start (preview)
New lessons open with one editable Do Now slide, four empty question slots and a single obvious next action: Plan first teaching chunk. Type or paste into each slot. Question options reveal the topic generator, symbols, hidden answers and advanced tools. Pasting into an individual starter slot replaces it rather than adding another question. Existing imported projects are not automatically given a starter. The chunk dialog prioritises topic and learning intention, with sequence adjustments in a disclosure. The previous teaching engine and tools remain. This is a preview; verify classroom projection and export before relying on it.

## Emmy 2.1.2 — shared maths library and Slides

- Every inline editable question, including each of the four Do Now slots, has a direct Choose/Change question button. The chunk creation and activity editing dialogs use the same searchable visual library. Search, six subject areas, recent choices and locally saved favourites are available. The catalogue has 132 entries including Write my own, five interactive representations, and 18 compound area presets (some entries are different representations of a skill, not distinct GCSE skills).
- Compound area questions retain their editable dimensions and calculated answers. Decomposition lines are hidden by default; the question card has a checkbox to show them. Existing Teach-mode split/rejoin tooling remains in place. L and T shapes have dedicated diagnostic templates suggested for hinge/recheck slides. Other shapes still require choosing or authoring a diagnostic.
- Slides replaces Classic as a presentation-first workspace: flat thumbnails, one-click blank slides, template layouts, the original drag/resize canvas, and direct Text, Maths, Diagram, Paste screenshot, Image, Link, and Maths question controls. A library question fills an empty blank slide or inserts a new slide. The same JSON project and Teach mode are retained. Manually editing generated slides may prevent their activity from being regenerated in Planner; this protects manual edits. No automatic lossless conversion of arbitrary slide edits into a teaching chunk is claimed.
- The catalogue includes existing question and diagram engines, but the separate visualisation suite, nets, diagnostic editor and advanced sequence editor remain specialised tools. There is no claim of complete GCSE coverage. Review generated questions before use, particularly diagrams that include clues or use approximate answers.
- Isolated Chromium checks loaded all scripts in order with local storage stubbed; tested four-slot starter, 131 prebuilt library seed entries, compound selection, generated L-shape teaching chunk, L-shape hinge, JSON cleaning round-trip, Slides switch, blank-slide insertion and T-shape question generation. Normal HTTP navigation was blocked in the test environment; deployed clipboard permissions, live manipulative animations, school hardware and exports were not regression-tested.

### Curriculum coverage — initial inventory
The six categories follow the current DfE GCSE mathematics subject-content areas for England (https://www.gov.uk/government/publications/gcse-mathematics-subject-content-and-assessment-objectives). This is a library inventory and gap list, not a formal specification compliance audit.

| Area | Existing examples in the library | Priorities to investigate/add |
|---|---|---|
| Number | fractions, decimals, signed arithmetic, indices, surds, HCF/LCM, rounding, bounds, standard form | fractions of quantities, FDP conversions, written methods, estimation, recurring decimals |
| Algebra | expanding/factorising, linear and quadratic equations, sequences, functions, graphs, inequalities, simultaneous equations | rearranging formulae, graphical inequalities, completing the square variants, algebraic proof, graph transformations |
| Ratio and proportion | percentages, ratio sharing, rates, density, direct/inverse proportion, scale factors | compound unit conversions, best buys, more contextual and multi-step problems |
| Geometry and measures | area, compound area, volume, angle facts, Pythagoras, right-angle trigonometry | compound area with missing derived lengths, perimeter, surface area, bearings, constructions, circle theorems, transformations, sine/cosine rule, vectors and proofs |
| Probability | basic probability, complements, trees and Venn diagrams | sample spaces, relative frequency, conditional probability, independent/dependent events and combined-event variations |
| Statistics | means, medians, range, IQR, charts, box plots, histograms, cumulative frequency | sampling and bias, interpreting/comparing distributions, scatter and time series questions, grouped-data estimates |

A topic may already be supported by a specialised tool or a single recipe elsewhere; the priority is reusable, validated question families with meaningful variation and, where useful, diagnostic distractors. The full curriculum audit remains to be completed.

## Emmy 3.0 preview — sequence-first Planner

This is a new Planner interface on the existing v2.1.2 mathematical, presentation and file engines, not a replacement of all application internals. `planner3.js` and `planner3.css` provide the new interface. Keep the v2.1.2 site and your original JSON files until you have verified your own classroom workflow.

### Plan a lesson

- New lessons start with four empty **Starter** slots. Choose maths, type directly, or paste a screenshot into a focused slot. No questions are chosen automatically. Optional question options include upload, answer, LaTeX and scaffold.
- Add a teaching chunk: it starts with three empty I do / We do / You do rows. Choose a model in the maths library, copy the previous example into the next empty row, or write/paste your own. Edit values in each row; changed parameters relative to the previous same-family question are highlighted. Scroll to view the whole sequence, and click a preview to expand its diagram.
- Add any number of Similar/You do, What if, Reset, Extension, or Exposition rows manually. Duplicate and reorder rows, delete a whole chunk, or use Undo/Redo. The teaching order is yours. Choose a prerequisite, hinge or recheck diagnostic from the existing diagnostic editor; it starts blank and does not select a topic for you.
- Lesson information and objectives, optional teaching notes per chunk and notes per question are stored alongside the content. Print lesson plan produces a detailed A4 browser print view including example previews, answers and diagnostic explanations. Use the browser's print dialog to save as PDF. Separate summary/crib-sheet layouts are not in this preview.
- Slides mode, More activities and Visualise retain the original tools, including freeform editing, specialised literacy tools and live representations. Manually edited slides that no longer match their generated activity remain accessible in Slides rather than being regenerated. Some advanced operations still use the legacy dialogs. The Starter name is used for the new generated template; old embedded school-background artwork is not rewritten.
- The new shared text renderer typesets explicit `$...$` / `\(...\)` maths and common caret exponent, simple fraction, surd and superscript expressions with the bundled MathJax renderer. Legacy plain text stays intact. For complex expressions use explicit LaTeX delimiters or the LaTeX field. Invalid or unsupported inline notation falls back to text. No timing warnings; existing classroom timers remain available.
- Undo/Redo retains up to 20 recent JSON snapshots in this session (memory bounded); save a JSON file before leaving the tab. No lesson content is stored on a server.

### Compatibility and checks

The JSON file format intentionally remains the established `version: 1` format with optional planning metadata. No old source JSON is overwritten. Existing old files with structured activities can continue to use the planner when their slide signatures match; other content remains editable in Slides.

Isolated Chromium checks passed for: four-slot Starter and new lesson; choosing index law and compound area examples; MathJax rendering in preview and Teach; copying a previous example and changing parameters; highlighting changes; expanding geometry; adding a hinge; integrated notes and print markup; switching to Slides and back; delete and undo chunk; JSON round trip; synthetic screenshot clipboard event into Starter. Sample projects generated by actual v1.0.2, v2.0.7 and v2.1.2 releases imported with original slide/block counts. This is not exhaustive compatibility certification for all personal JSON files, exports, embedded school templates, live animations or school hardware. Normal deployed clipboard permissions, real print output and full export regression still need testing. Keep the stable version available.

### Installation

The full ZIP is a standalone static website; unzip into a separate test folder and serve via your normal GitHub Pages/static server. The incremental ZIP contains just `index.html`, `planner3.js`, `planner3.css`, and `README.md` and is intended for v2.1.2 only. Do not publish private school template packs or pupil data.


## Emmy 3.0.1 preview — classroom routines and volume

Install over 3.0 preview using the incremental ZIP, or use the complete site. Back up your JSON lessons first. New teaching chunks begin with one I do slide, followed by a paired We do / You do slide. Extra You do, What if, Reset and Extension rows reuse the same editable left example. What if shows a whiteboard and change-arrow cue with “Keep working”; Reset shows a whiteboard and restart cue with “Clear boards”. The quick whiteboard timers are available in paired Teach slides. New generated activities and diagnostic questions default to zero seconds. Existing explicitly saved timings are preserved. Existing legacy chunk slide layouts are preserved by default; eligible structured chunks with adjacent single We do and You do examples offer an explicit “Use fixed We do layout” conversion. Move exposition using the row arrows. The first paired rows are moved together; independently moving the first left and right examples would break the pairing.

Search the maths library for **fill with unit cubes** or **filling a water tank**. Set dimensions in centimetres and choose a fill percentage for the water tank. In Teach, use the contextual model button to build the first layer, fill remaining cubes, or animate water to the selected depth. The answer is derived from those same dimensions. Hide the model or reveal it later via Question options. Reduced-motion preferences skip the intermediate animation. Printed/exported slides use static starting representations. These are cuboid models, not a fluid simulation or a general container-shape library.

The shared text renderer now typesets whole mathematical runs (e.g. polynomials, index laws and basic arithmetic), rather than just the superscript, and wraps mixed text and maths on the canvas. Complex or ambiguous custom notation should be enclosed in explicit LaTeX delimiters. Invalid notation falls back to the source text. Older lesson files retain their stored slide and block data. Isolated browser tests cover generated pair layout, same left-panel signature, editing shared We do, stage reordering, model answers, unit-cube animation, quick timers and new/legacy JSON import. Full deployed browser, school-template, physical print and export regression tests are still outstanding.

### 3.0.2 preview — literacy, labels and active observation
- Planner has dedicated single-slide editors for I say / We say, Fill in the blanks, Definition and Read notation. Insert them from More activities or the literacy menu in a chunk. They do not inherit the fixed We do layout.
- In a diagram question, open Question options & teaching notes → Adjust diagram labels. Select/drag a label or use arrow buttons, then Apply. Question offsets are retained when generating slides; bounds include moved labels. Cuboid and simple triangular-prism edge labels prefer silhouette edges and outward offsets. Intentional internal measurements remain internal.
- Optional chunk teaching plan includes an active-observation focus. Print lesson plan includes lined reflection space. Observation sheet prints an anonymous configurable rectangular desk grid, chunk look-fors, space for observed patterns and responsive action, and post-lesson reflection. No pupil names or seat records are stored.
- Compatible with existing 3.0.1 files; no format change. Tested in isolated Chromium: literacy creation, cloze word bank, placement inside chunks, label nudge persistence, print markup and save/reopen. Physical printing, all diagram/rotation cases, and classroom interaction need further testing.

### 3.0.3 preview — free-form observation and reflection
- Observation sheet now prints directly, without desk setup, grid, pupil names or seat records. Includes planned look-fors when present, a large unlined observation area, three lines for responsive action and thirteen lines for post-lesson reflection.
- The detailed lesson plan also includes thirteen ruled reflection lines. Print styles use A4 portrait; longer planned notes may cause an additional page. No lesson data format changes.

### 3.0.4 preview — browse and teach by topic

- In Planner, choose **Choose maths**. Browse six topic areas or search across all of them. **Favourites** and **Recent** are separate; existing favourites are retained on the same origin. Try “compound area”, “compound shapes”, or “L-shape” to find an L-shape question.
- Added 14 editable maths question families for KS3 and GCSE: equivalent fractions, subtracting unlike fractions, decimal addition, rearranging formulae, equations with unknowns on both sides, best buys, kilometre/metre conversion, scale drawings, midpoints, vector translations, cuboid surface area, arc length, relative frequency, and estimating a mean from grouped data.
- Added diagnostic templates for cuboid surface area, arc length, and probability without replacement.
- In **Visualise**, browse by topic or search for individual proofs. Three new investigations are available: **Cuboid volume: unit cubes**, **Arc length & sector area**, and **Stepped tank: depth–time graph**. The tank and cuboid also have stepping controls in Present mode.
- This full ZIP is a separate preview, not a live deployment. Unzip it and open `index.html` in Chrome to try the main screens. Use a local web server or hosted preview for cross-tab visual insertion. Keep your previous version and export any in-progress lesson as JSON before trying the preview.

### 3.0.5 preview — Slides workspace and classroom fixes

- **Slides:** The content and question tools are visible by default, above the 16:9 canvas. The canvas fits the width and height available rather than expanding to the full width. Notes and the slide list still scroll independently when needed.
- **Compound interest:** The generators round the exact final balance to the nearest penny, without rounding between years. For example, £50 at 3% for two years gives £53.05. As before, saved slide text does not regenerate automatically just by opening a lesson.
- **Visualise:** Tabs keep their own destinations. Adding to a generated activity puts the visual on a separate slide after the activity or teaching chunk, so the original questions stay editable in Planner. A freeform slide still receives the visual in its selected panel.


## v1.0 — Integrated Plan / Slides workspace

- Reorganised the primary workspace into **Plan**, **Slides**, **File**, and **Present**.
- Plan is the sequence-first lesson workspace; Slides opens the full slide editor.
- Added a persistent live slide preview beside the lesson sequence, with a direct **Open in Slides** handoff.
- Moved lesson file actions (open/new, templates, save JSON, print, export and appearance) into the File menu.
- Preserved the existing lesson JSON schema, slide engine, booklet page support, hidden-edge controls, diagnostics, visualisers and export tooling.
- Existing hand-edited slide content remains protected by the activity signature check: once a slide is manually changed, the planner no longer silently treats it as an untouched generated activity.

This is a browser-only static application. Open `index.html` or deploy the folder contents to GitHub Pages as described above.


### PDF section import (v1.0)
- In Slides, choose **Import PDF sections**. The first version looks for long horizontal table borders, lets you choose a PDF page range, processes that range in batches of five pages locally in the browser, and previews candidate crops before creating one slide per selected section.
- Crops are embedded into the lesson as images to preserve the source typography and diagrams. Adjust each crop's top and bottom before creating slides.
- The PDF bytes are processed in the browser and are not uploaded. PDF.js 4.10.38 is loaded from jsDelivr when the feature is first used; the browser must be able to reach `cdn.jsdelivr.net`. If school policy blocks third-party code, do not use this feature until the library can be self-hosted in the project.
- Version one is designed for clearly bordered horizontal sections. Unbordered or complex multi-column layouts may be detected as one region or incorrectly split; always review the crop preview before importing.


### Cross-section rendering correction (v1.0 maintenance)
- Corrected cross-section overlays to use the same scaled, rotated screen coordinates as the rendered solid. Previously, raw projected 3D coordinates were inserted directly into SVG screen space, so the highlighted cut could appear detached, misplaced or blob-like.
- Applied the same coordinate correction in Visualise and in Teach/presentation slides.
- Verified intersection polygons for cuboids, cubes, triangular prisms and square-based pyramids using the local geometry engine.
