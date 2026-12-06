# Emmy blog

Put each blog post in this folder as a `.md` file.

Because GitHub Pages is static hosting, it cannot automatically list every file in a folder. After adding a post, add its details to `posts.json`:

```json
[
  {
    "file": "my-first-post.md",
    "title": "My first post",
    "date": "2026-12-06",
    "excerpt": "A short introduction to the post."
  }
]
```

The `file` value must match the Markdown filename exactly. Posts are displayed newest first. Supported Markdown: headings, paragraphs, bold, italics, lists, blockquotes, inline code and links.
