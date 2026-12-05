EMMY — GITHUB PAGES ROOT PACKAGE

This package is designed for the GitHub Pages USER SITE repository
named "mikeyhiggs.github.io".

Correct published URLs:
  https://mikeyhiggs.github.io/
  https://mikeyhiggs.github.io/planner.html

IMPORTANT: Upload the CONTENTS of this folder directly into the ROOT of
that repository. Do not create another folder called emmy or emmy-tools,
and do not upload the ZIP file itself.

After upload, the repository root should contain:
  index.html
  planner.html
  planner3.js
  planner3.css
  style.css
  app.js
  vendor/
  templates/
  ...the remaining Emmy files and folders

The homepage redirects to ./planner.html. App assets are referenced using
relative paths from the repository root. There is no /emmy/ URL prefix
because this is the special GitHub Pages user-site repository.

GitHub settings:
  Settings → Pages → Deploy from a branch
  Branch: main (or your publishing branch)
  Folder: / (root)

After GitHub Pages finishes deploying, open:
  https://mikeyhiggs.github.io/planner.html

If replacing an existing repository, back it up first. Keep the vendor,
templates, and all other asset folders; the planner may load files from them.
