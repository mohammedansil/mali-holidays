# Putting maliholidays.com live — Cloudflare Pages (free)

Total running cost: only the domain(s). Hosting, SSL (https) and the global CDN are free.

You do the steps marked **👤 You** (accounts, payments, passwords). Claude can do the **🤖 Claude** steps.

---

## 1 · Buy the domains 👤 You
- **maliholidays.com** — easiest at **Cloudflare Registrar** (dash.cloudflare.com → Domain Registration → Register). Sold at cost, ~US$10–11/year, and it's then already connected to Cloudflare.
- **maliholidays.in** — if Cloudflare doesn't offer `.in`, buy it at any Indian registrar (GoDaddy, BigRock, Hostinger, etc.), then in step 5 point it at Cloudflare.

### 1b · Move maliholidays.com's DNS to Cloudflare 👤 You (bought at another registrar)
Do this early — the switch can take a few hours.
1. dash.cloudflare.com → **Add a domain** → `maliholidays.com` → choose the **Free** plan.
2. Cloudflare scans existing records, then shows **two nameservers** (like `xxx.ns.cloudflare.com`).
3. At your registrar: open the domain → **Nameservers / DNS** → choose **custom nameservers** → paste Cloudflare's two → save. Remove any old ones.
4. Back in Cloudflare, click **Check nameservers**. When it says **Active**, the domain is ready for step 4.
> If you use email on this domain at the registrar, tell Claude before switching — those mail records must be copied across.

**GoDaddy specifics** (menu names may differ slightly): godaddy.com → sign in → **My Products** → next to `maliholidays.com` click **DNS** (or the domain → **Manage DNS**) → **Nameservers** tab → **Change Nameservers** → **I'll use my own nameservers** → enter Cloudflare's two → **Save** → confirm the warning.
Also check **DNSSEC** is **off** in GoDaddy (Domain settings → DNSSEC) — if it's on, turn it off before switching, or the site won't load.

## 2 · Put the code on GitHub 👤 You + 🤖 Claude
1. 👤 Create a free account at github.com and an **empty private repository** called `mali-holidays`.
2. 🤖 Claude commits the `site/` folder and pushes it (you'll be asked to sign in to GitHub on this computer).

> Prefer no GitHub? Cloudflare also accepts a drag-and-drop upload of the built `dist` folder — but every update then has to be uploaded by hand.

## 3 · Create the Cloudflare Pages project 👤 You
dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git** → pick `mali-holidays`, then:

| Setting | Value |
|---|---|
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (or `site` if the repo contains the whole folder) |
| Environment variable | `NODE_VERSION` = `20` |

Click **Save and Deploy**. In ~1 minute you get a free address like `mali-holidays.pages.dev` — check the site there first.

From now on, **every push to GitHub redeploys automatically.**

## 4 · Connect your domain 👤 You
Pages project → **Custom domains → Set up a domain** → add `maliholidays.com`, then again for `www.maliholidays.com`.
Then make `www` forward to the main address: **Rules → Redirect Rules → Create**: if hostname equals `www.maliholidays.com` → redirect (301) to `https://maliholidays.com${path}`.

## 5 · Make maliholidays.in forward to .com 👤 You
1. Cloudflare → **Add a site** → `maliholidays.in` (Free plan). Cloudflare shows two nameservers.
2. At the registrar where you bought `.in`, replace its nameservers with those two (can take a few hours).
3. Add a DNS record: `A` · name `@` · `192.0.2.1` · **Proxied** (orange cloud). Same for `www`.
4. **Rules → Redirect Rules**: hostname contains `maliholidays.in` → 301 to `https://maliholidays.com${path}`.

## 6 · Enquiry email (replaced FormSubmit on 2026-11-30)
Enquiries from "Email it to us" go to `/api/enquiry` (functions/api/enquiry.js), which calls the helper Worker `mali-mailer`
(folder `mailer/`, deployed from GitHub, root dir `mailer`) to send through **Cloudflare Email Sending** from
`enquiries@maliholidays.com` to the owner's Gmail. The recipient must stay a *verified destination address*
(Cloudflare → Email Service → Email Routing → Destination addresses) while the account is on the free plan.
- The Pages project needs two bindings: `STATS` (KV `mali-stats`) and `MAILER` (service binding → `mali-mailer`). Bindings apply to **production only** — branch previews can't send email.
- Every enquiry is also saved for 30 days in KV `mali-stats` under keys starting `enq:` (so none is lost if email fails).
- If email stops arriving: check the mali-mailer Worker logs; WhatsApp/Call are unaffected. The form shows visitors an honest error with a WhatsApp fallback.

## 7 · Tell Google 👤 You
1. **Google Search Console** (search.google.com/search-console) → add `maliholidays.com` (Domain property; verify via Cloudflare DNS — it offers to do it automatically).
2. **Sitemaps** → submit `https://maliholidays.com/sitemap.xml` (36 pages).
3. **Google Business Profile** → Edit profile → **Website** → `https://maliholidays.com`. (It currently says "Add website".)
4. Instagram bio → add the website link.

---

## Updating the site later
- Business facts (phones, fleet, ratings): `src/data.js`
- Routes, seasons, FAQ answers, gallery: `src/data2.js`
- All wording, English + Malayalam: `src/i18n.jsx`, `src/i18n2.js`

Change the file → commit → push. Cloudflare rebuilds in about a minute.

To check locally first: `npm install`, then `npm run build && npm run preview` → http://localhost:4173

---

## Tap counter + analytics (set up 2026-11-30)
- **Visitors:** Cloudflare → Analytics & logs → Web analytics → maliholidays.com (automatic, no cookies).
- **Historical tap counts** stay in Workers KV → `mali-stats`. Keep the `STATS` binding for enquiries.
- **New tap counts** use D1. Each accepted tap increments one row keyed by UTC day, action and page. Sum the page counts for the daily total.

Before deploying the new counter:

1. Create the `mali-taps` D1 database with `npx wrangler d1 create mali-taps`. Apply the schema with `npx wrangler d1 execute mali-taps --remote --file=db/tap-counts.sql`.
2. Add the `TAP_DB` D1 binding to the production Pages project and select `mali-taps`.
3. In the `maliholidays.com` zone, add a WAF rate-limiting rule matching URI Path equal to `/api/tap` or `/api/tap/`. Count by IP and block for 10 seconds after 30 requests in 10 seconds. The production function accepts taps on `https://maliholidays.com`. For a preview test, set `TAP_ORIGIN` to the exact preview origin and use a separate D1 database.
4. After deployment, confirm a real tap produces a 204 response and increments the corresponding row. To see daily totals, run `SELECT day, action, SUM(count) AS taps FROM tap_counts GROUP BY day, action ORDER BY day DESC, action;` in the D1 console.

## Offline app

The production build generates `sw.js`. After the first online visit finishes caching, the installed app can open and navigate offline. Photos load from cache after they have been viewed on a visit controlled by the service worker. Weather, maps, WhatsApp and enquiry emails require a connection.
