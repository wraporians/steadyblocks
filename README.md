# steadyblocks

Website for [steadyblocks.dev](https://steadyblocks.dev). Static, no build step: `public/` is served as-is.

## Deploy (Cloudflare Pages)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → `wraporians/steadyblocks`.
2. Build command: leave empty. Build output directory: `public`.
3. Custom domains → add `steadyblocks.dev` and `www.steadyblocks.dev`.
4. DNS at Spaceship: add the records Cloudflare shows, or move nameservers to Cloudflare.
5. Verify https://steadyblocks.dev loads and the booking demo works.

## Copy rule

Visitor-facing copy only: no roadmap, release-process or internal status language on the page. One honest line by the install snippet until packages are on npm; update it at first publish.
