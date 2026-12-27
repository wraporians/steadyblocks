# steadyblocks

Website for [steadyblocks.dev](https://steadyblocks.dev). Static, no build step: `public/` is served as-is.

## Current page

A Coming Soon page. It says what Steadyblocks is — UI components for React, Vue
and React Native, comfort themes (density, text size, motion), accessibility,
agent-ready docs — and what arrives with the first release: 66 components,
themes, documentation and npm packages. The only call to action is the GitHub
repository (watch/star for release notifications); there is no email capture.

Identity is the datum-course logo in `public/logo.svg` (ink `#14201A`, green
accent `#0E6B4A`, paper `#F4F7F5`, with dark-mode variants). Favicons:
`public/favicon.svg`, `favicon-32.png`, `favicon-16.png`, `apple-touch-icon.png`.
Every colour and font comes from the tokens at the top of `public/index.html`.
No gradients, glass, pills, eyebrows or card grids; focus-visible outlines,
`prefers-reduced-motion` and `prefers-color-scheme` are honoured.

The earlier playground rebuild is preserved outside `public/` (not served,
not in this repository) and returns when the library is ready to show working
components.

## Deploy (Cloudflare)

Cloudflare Worker serves `public/` from `wraporians/steadyblocks` main.
Push to main and verify https://steadyblocks.dev loads the Coming Soon page
and the GitHub links resolve.

## Copy rule

Visitor-facing copy only: no roadmap, release-process or internal status
language on the page beyond an honest "coming soon".
