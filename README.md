# steadyblocks

Website for [steadyblocks.dev](https://steadyblocks.dev). Static, no build step: `public/` is served as-is.

## Design

Identity is stacked, level courses of blocks (see `public/logo.svg`): the library
holds its level while the theme changes around it. Deep ink (`#0C1524`) with a
cobalt accent (`#1B4BD8`) is the default palette; teal, slate and crimson are
alternates, each with a real dark mode. No yellowish paper/sage, no gradients,
glass, pills, eyebrows or card grids.

The first screen is a working playground, not a picture of one: Button, Input
(with a real invalid state), Tabs, Switch, Slider and Dialog, plus live theme
controls for palette, mode, density, text size and motion. The code panel
rewrites itself from the current state. Below it: a searchable catalogue of
all 66 components and a spec table. Every colour and font comes from the
tokens at the top of `public/index.html`; comfort values match the product
contract (density compact/comfortable/spacious, text standard/large/larger,
motion full/reduced/none).

Note: the site palettes (cobalt/teal/slate/crimson) lead the product rename;
product tokens still carry the older curated palette names and need syncing
before publish.

## Deploy (Cloudflare)

Cloudflare Worker serves `public/` from `wraporians/steadyblocks` main.
Push to main and verify https://steadyblocks.dev loads, the theme controls
retheme the whole page, and catalogue search filters.

## Copy rule

Visitor-facing copy only: no roadmap, release-process or internal status
language on the page. One honest line by the install snippet until packages
are on npm; update it at first publish.
