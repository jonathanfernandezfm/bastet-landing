# Bastet Figures landing page

![Landing page](https://img.shields.io/badge/Landing_page-1f6feb?style=flat-square)
![2026](https://img.shields.io/badge/2026-6e7781?style=flat-square)

The marketing site for Bastet Figures, a brand that sells 3D STL sculpts for resin printing. It was built for the client and introduces the monthly subscription, the store and the latest releases.

## What it does

- Presents the brand in a single page with an Egyptian look: gold columns, light rays and floating particles.
- Pulls the latest products live from the brand's Gumroad store and shows them in a gallery, with a skeleton grid while they load.
- Groups releases by the month named in each product description, for a monthly collection section.
- Shows the two subscription tiers, Sacred Feline at 9 euros and Eye of Bastet at 12 euros a month, with what each one includes.
- Links to the Patreon, Gumroad, Discord, Instagram and Facebook pages.
- Switches between light and dark themes, remembers the choice, and defaults to the visitor's system setting.
- Ships SEO basics: page title and description, canonical URL, Open Graph and Twitter tags, structured data for the organization and both tiers, a sitemap and `robots.txt`.

## How it was built

| Layer | Choice |
| --- | --- |
| Framework | React 19, TypeScript, Vite 7 |
| Rendering | `vite-react-ssg`, pre-rendered to static HTML at build time |
| Styling | Tailwind CSS 4 with inline keyframe animations |
| Data | Gumroad's public product search endpoint, read in the browser |
| Hosting | Docker image: Node build stage, then nginx |

The page is pre-rendered so search engines get the full content, while the product gallery is fetched in the browser. The fetch tries Gumroad directly first and falls back to a CORS proxy if the direct request fails. The nginx config adds gzip, basic security headers and a one-year cache for the hashed asset files.

```
src/pages/        the landing page
src/hooks/        dark mode hook
src/components/   loading fallback
public/           images, sitemap, robots.txt
Dockerfile        build and nginx serve
nginx.conf        compression, headers, caching
```

## Run it locally

```bash
pnpm install
pnpm dev
```

Then open http://localhost:4000. To build the static site, run `pnpm build`. To build the container, run `docker build -t bastet-landing .`.

## Credits

Built by Jonathan Fernández for Bastet Figures.

## Related

- [bastet-figures](https://github.com/jonathanfernandezfm/bastet-figures), an earlier Astro mockup of the brand site.
