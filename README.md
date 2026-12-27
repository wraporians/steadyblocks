# steadyblocks

Client website for steadyblocks.dev. Static, no build step.

## Manual repo creation (integration blocked: 403 on org repo create)
1. github.com/organizations/wraporians/repositories/new → name `steadyblocks`, public, no README (this folder has one).
2. Push: `git init && git add . && git commit -m "Steadyblocks site" && git branch -M main && git remote add origin https://github.com/wraporians/steadyblocks.git && git push -u origin main`

## Cloudflare Pages deploy
1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → `wraporians/steadyblocks`.
2. Build command: (leave empty / `exit 0`). Build output directory: `public`.
3. Deploy, then Custom domains → add `steadyblocks.dev` and `www.steadyblocks.dev`.
4. DNS: if domain stays at Spaceship, add records Cloudflare shows (CNAME @ → `<project>.pages.dev`, CNAME www → same); or move nameservers to Cloudflare for automatic setup + free Email Routing later.
5. Verify https://steadyblocks.dev loads, logo/demo work.

Honest status on site: pre-release, nothing on npm yet. Update copy at first publish.
