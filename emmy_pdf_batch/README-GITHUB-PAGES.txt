EMMY v1.0 — GITHUB PAGES UPLOAD

1. Back up your existing GitHub repository (download ZIP or make a branch).
2. Extract this entire ZIP on your computer.
3. Upload the CONTENTS of the extracted folder to the ROOT of your GitHub repository. Do not upload the ZIP itself and do not put everything inside an extra folder.
4. Keep the emmy/ folder and its contents exactly as they are. The root index.html redirects directly to ./emmy/index.html.
5. In GitHub: Settings → Pages → Deploy from a branch → select your branch (usually main) and /(root). Save.
6. Wait for the deployment to finish, then open https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/ and hard-refresh (Cmd+Shift+R on Mac).

Expected repository layout:
  index.html
  site.css
  .nojekyll
  emmy/
    index.html
    planner.html
    planner3.js
    planner3.css
    ...all remaining app assets

The root address now redirects directly to the Emmy homepage. Keep the emmy/ folder and all its assets in place.
