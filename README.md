# bigfame.co

Static site served by Cloudflare Pages. A push to `main` goes live.

## Layout (since 2026-12)

- `/` Chinese, `/ja/` Japanese, `/en/` English. Each has home, sectors, catalog (with parts index and item pages), projects, engineering and inquiry.
- `assets/` shared CSS, JS and images.
- `case/toughline/` hidden showcase page (noindex, not in the sitemap or navigation). Do not remove.
- `_redirects` sends every URL of the old `/tw` `/jp` `/en` site to the closest new page.
- `_headers` keeps `noindex` on hidden pages.

## How the pages are made

**The HTML in this repo is the source of truth** (decided 2026-12-10). Edit the HTML files here directly, through a pull request.

The old generator (`build.mjs` and its `data/*.json`, in the company Drive under `Website_Big_Fame/prototype_flagship`) is out of date: it has no company pages, no structured data, no Japanese typefaces and different titles. Do not run it and copy its output here, or it will undo those pages.

The inquiry form posts to Web3Forms, which emails the inbox registered to the access key in `inquiry/index.html`.

`npm run build:css` is kept only so the existing Pages build command keeps working; the new pages do not use Tailwind.

## Type system

Each language sets its own typefaces in `assets/flagship.css` (`html[lang="ja"]` and `html[lang="en"]` blocks at the end of the file). Japanese pages load Shippori Mincho B1 and Zen Kaku Gothic New from Google Fonts. Text sizes are limited to 13, 14, 16, 18 and 20px.
