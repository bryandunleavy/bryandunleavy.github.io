# Bryan Dunleavy — Personal Hub

Canonical static hub for **[bryandunleavy.github.io](https://bryandunleavy.github.io)** with custom domain **[bryandunleavy.com](https://bryandunleavy.com)** (`CNAME` committed in-repo). Pure HTML + Tailwind CDN + Font Awesome — no build step.

This repo is the source of truth for the personal hub (family, realtor story, community, buy/sell lead forms). Bryan’s eXp listings site remains at [bryandunleavy.exprealty.com](https://bryandunleavy.exprealty.com/).

## Pages

| Page | File | Notes |
|------|------|--------|
| Home | `index.html` | Hero, pillars, booking/contact CTAs |
| About | `about/index.html` | Identity and service area |
| Contact | `contact/index.html` | Booking, phone, email, office |
| Privacy | `privacy/index.html` | What this static site collects |
| Family | `family.html` | Story with Emily, gallery |
| Realtor | `realtor.html` | Bio, services, testimonials, listings CTAs |
| Community | `community.html` | Parade, AOH, St. Baldrick’s |
| Buy | `buy.html` | Buyer process, compensation, intake form (`lead_type=Buyer`) |
| Sell | `sell.html` | Seller process, compensation, valuation request (`lead_type=Seller`) |

Also present: `.nojekyll`, `CNAME` → `bryandunleavy.com`, `images/`, `llms.txt`, `robots.txt`, `sitemap.xml`, `og.png`.

## GitHub Pages setup

1. Repo: `bryandunleavy.github.io` (user site) or equivalent with Pages enabled on `main` / root.
2. Settings → Pages → Source: Deploy from branch `main` / `/ (root)`.
3. Custom domain: `bryandunleavy.com` (file `CNAME` already set). Point DNS (A/AAAA or CNAME per GitHub docs) and enable HTTPS once DNS verifies.
4. `.nojekyll` skips Jekyll processing so paths and assets stay as committed.

Local preview:

```bash
cd bryandunleavy.github.io
python -m http.server 8000
# open http://localhost:8000
```

## Cloudflare Workers

The same static files deploy to Cloudflare Workers. `.assetsignore` keeps `.git`, Worker source, and other non-public files out of the uploaded assets. `src/worker.js` serves Markdown when a request to `/` or a missing path sends `Accept: text/markdown`, and otherwise returns the existing HTML and static files.

```bash
npm install
npx wrangler dev
npm test
```

## Booking and contact

The homepage contact section and header/hero CTAs send people to **[https://book.bryandunleavy.com](https://book.bryandunleavy.com)** for a 15-minute consult call, a 30-minute consult call, or a 60-minute showing. Direct contact remains phone/text `864-357-5375` and email `bryan.dunleavy@exprealty.com`.

Buy, Sell, the homepage, `llms.txt`, and the Worker Markdown homepage describe the working process and state that commissions and broker compensation are fully negotiable and not set by law. Terms are agreed in writing: a listing agreement for sellers, and a written buyer representation agreement before touring homes. No standard commission rate or fee is published.

Buy and Sell still post to Formspree placeholders (`https://formspree.io/f/YOUR_FORM_ID`). Until those IDs are replaced, client-side handlers open a **mailto** draft to `bryan.dunleavy@exprealty.com`.

Hidden fields on funnel pages:

- Buy: `lead_type=Buyer`
- Sell: `lead_type=Seller`

## Images — use real photos before traffic

`images/` still has placeholder visuals. **Swap in real photography before any public traffic or ads.** Keep similar aspect ratios where possible. Source photos for cropping live under `images/real-photos/` when ready.

## SEO

Homepage includes canonical URL, Open Graph tags, `og.png`, and RealEstateAgent + Organization JSON-LD. Agent discovery files: `/llms.txt`, `/robots.txt`, `/sitemap.xml`.

## Design

- Primary: `#0f4c3a`
- Background: `#f8f5f1`
- Type: Playfair Display (headlines) + Inter
- External listing links on Home, Realtor, Buy, and Sell → https://bryandunleavy.exprealty.com/

## Contact

- Phone: (864) 357-5375
- Email: bryan.dunleavy@exprealty.com
- Instagram: [@bryandunleavyrealtor](https://www.instagram.com/bryandunleavyrealtor/)
- Professional site: [bryandunleavy.exprealty.com](https://bryandunleavy.exprealty.com/)

---

Built for the Upstate. Let’s find your happy place.
