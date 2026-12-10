# Working on bigfame.co

## Source of truth
- The HTML in this repo is the source of truth. Edit it directly.
- Never run the Drive `build.mjs` generator or copy its output here: it is out of date and would erase the company pages, JSON-LD, Japanese fonts and SEO titles.

## Change process
1. Branch from `main`, change the files, open a pull request. `main` is the live site (Cloudflare Pages).
2. Post the Cloudflare preview link. Merge only after the owner has looked at the preview and said yes.
3. Keep the three languages in step: `/` (Traditional Chinese), `/ja/`, `/en/`. A change to one page goes to all three, along with its `hreflang`, `canonical`, `sitemap.xml` entry and internal links.
4. Check `_redirects` before adding or moving a page: Cloudflare applies a redirect before serving a file at the same path.

## Content rules
- Public contact is only `sales@bigfame.co`. No personal names or personal emails.
- Clients have not authorized case studies: show products only, with no client names, logos or recognizable storefronts. Case pages use real photos; AI-generated scenes are illustrations and never go in case sections.
- Do not invent facts (clients, certifications, numbers, capacity, lead times). Ask the owner.
- Facts already approved for publication: founded 1988; Taipei HQ (7F, No. 112, Huaining St., Zhongzheng Dist., +886-2-2311-8601); tax ID 23017123; Malaysia branch Sunnyward (Johor); 9+ countries; D-U-N-S certified; IKEHIKO Taiwan sole distributor; MOQ varies by item, small runs welcome; samples from about 2 weeks.

## Hidden pages
- `/case/toughline/` is a hidden showcase (noindex via `_headers`, not in the sitemap or navigation). Do not remove it or change its contact address.
