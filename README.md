# vlust.github.io

My site, at <https://vlust.github.io/>: a blog, and the look its pages share.

- `index.html` lists what is written.
- `blog/<post>/` is one post: `index.html`, `post.css`, `post.js`.
- `look/` is the shared look. `look/index.html` shows every piece, and
  `look/starter.html` is an empty page to copy.

There is no build. GitHub Pages serves `main` as it is, so a draft is written
on a branch. Every page also opens straight from the file system.

## The look in another project

```html
<link rel="stylesheet" href="https://vlust.github.io/look/look.css">
<script src="https://vlust.github.io/look/look.js"></script>
```

To pin a version, load a tag such as `look-v1` through jsDelivr, or copy the
folder.

## License

Code: [MIT](LICENSE). Text and figures: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Fonts: SIL Open Font License (`look/fonts/`).
