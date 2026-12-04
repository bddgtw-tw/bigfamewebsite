# bigfame.co

Static site served by Cloudflare Pages. A push to `main` goes live.

## Layout (since 2026-12)

- `/` Chinese, `/ja/` Japanese, `/en/` English. Each has home, sectors, catalog (with parts index and item pages), projects, engineering and inquiry.
- `assets/` shared CSS, JS and images.
- `case/toughline/` hidden showcase page (noindex, not in the sitemap or navigation). Do not remove.
- `_redirects` sends every URL of the old `/tw` `/jp` `/en` site to the closest new page.
- `_headers` keeps `noindex` on hidden pages.

## How the pages are made

The HTML here is generated. The generator (`build.mjs`, `data/template-slots.json`, `data/catalog-i18n.json`, `data/site-i18n.json`) lives in the company Drive under `Website_Big_Fame/prototype_flagship`. Edit the data there, run `node build.mjs`, and copy the output folders into this repo through a pull request. Untranslated strings are listed in `data/i18n-missing.json` after each build.

The inquiry form posts to Web3Forms, which emails the inbox registered to the access key in `inquiry/index.html`.

`npm run build:css` is kept only so the existing Pages build command keeps working; the new pages do not use Tailwind.
