# Shared header, footer and brand

`main` is the only source for the site header, footer, theme button and stylesheet. The homepage uses them directly. The scheduler (`rl-scheduling`) renders `components/SiteShell.jsx` and `components/ThemeToggle.jsx` at build time and copies `app/globals.css`, so a header change here reaches `/schedule/` with the next scheduler release.

On the homepage, `Header` links to page fragments such as `#research`. With `home={false}`, which the scheduler uses, the links start with `/` and the logo opens `/`.

## Brand files

`brand/tokens.css` and `brand/rl.svg` are this repository's copy of the shared brand assets, so a build needs nothing outside the checkout. `npm run build` and `npm run dev` generate two files from them, which are also committed:

| Source | Generated file |
| --- | --- |
| `brand/tokens.css` | `app/brand-tokens.css` |
| `brand/rl.svg` | `components/LogoMark.jsx` |

To change the brand, copy the new files from the `brand` repository into `brand/`, then run `npm run build` and commit the result. Do not edit the generated files.

## History

Until 2026-12-24 the shared header lived on a separate branch, `claude/shell-block-logo`, which needed a sibling `../brand` checkout to build. That branch is merged into `main`, so the commits named in older scheduler release records are still reachable here.
