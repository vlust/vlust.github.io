# vlust.github.io

What I publish, served at <https://vlust.github.io/>. For now that is a blog,
and the look every page of it wears.

```
index.html                     the list of what is written
blog/<post>/                   one folder per post: index.html, post.css, post.js
look/                          the look, shared by every page
  look.css                     tokens, type, the page, figures, code, the small pieces
  look.js                      theme, thread, status line, code renderer, helpers
  index.html                   the reference page: every piece once, with its classes
  starter.html                 an empty page in the look, for another project
  fonts/  icon.svg
```

Everything is static and every path is relative, so a page opens from the file
system and works under any address:

```
python3 -m http.server        # then http://localhost:8000
```

## The look

It comes from the [Pathfinder](https://github.com/vlust/pathfinder) page and its
viewer: black ground, white ink, visible 1 px lines, no curves in the interface.
`look/` holds what was not only about Pathfinder. Open `look/index.html` to see
each component with the classes that make it.

A page uses it like this:

```html
<link rel="stylesheet" href="../../look/look.css">
<link rel="stylesheet" href="post.css">      <!-- what only this page has -->
...
<script src="../../look/look.js"></script>
<script src="post.js"></script>              <!-- its figures, on window.Look -->
```

### In another project

The look is served from this site, so another project links it and keeps no
copy. Fonts come with the stylesheet.

```html
<link rel="stylesheet" href="https://vlust.github.io/look/look.css">
...
<script src="https://vlust.github.io/look/look.js"></script>
```

`look/starter.html` is a whole page with the top bar, the thread and the status
line in place: copy it and fill it in.

That address always serves the latest look. Releases are tagged `look-v1`,
`look-v2` and so on. A project that must not change loads a tag instead, or
copies the `look/` folder:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/vlust/vlust.github.io@look-v1/look/look.css">
<script src="https://cdn.jsdelivr.net/gh/vlust/vlust.github.io@look-v1/look/look.js"></script>
```

Two rules keep pages looking like one system:

- **Each colour has one job.** Lime is what is followed. Orange and blue are the
  page's two domains, and the page says what they are (fluidic and electrical on
  the Pathfinder page, control and data in the first post). Mint, amber and red
  are passed, changed and failed.
- **A page follows one thing.** It is named in the hero, plated in lime, and it
  stays in the status line at the bottom.

## A new post

Copy `blog/testing-infrastructure/` to a new folder, keep the top bar, the
thread and the status line, and write the sections as `section.step` blocks.
Add the post to `index.html`.

The numbers in the first post are not made up: `blog/testing-infrastructure/lake.py`
builds the DuckLake they come from (`uv run --with duckdb lake.py`).

## Publishing

GitHub Pages serves the `main` branch as it is; there is no build. What is on
`main` is live, so a draft is written on a branch.

## License

- Code, the look included: [MIT](LICENSE).
- Text and figures of the posts: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Fonts: Hanken Grotesk and Red Hat Mono, both under the SIL Open Font License
  (`look/fonts/`).
