# Porchlight Austin

An independent bilingual housing guide for Austin and Travis County. A resident picks a situation, compares providers, opens the instructions for a call or visit and tracks the next step privately on their device.

**Live demo:** https://porchlight-austin.vercel.app (prototype; verify details with the provider before calling or visiting)

See [research and scope](RESEARCH.md) for evidence, caveats and the proposed pilot. [Punto Verde Manta](https://github.com/TKennedysg/punto-verde-manta) inspired the map and status workflow. This implementation uses original code, city address points and a local vector basemap. It contains no location reports or photos of residents.

![Porchlight Austin with live Tavily verification badges](public/screenshot.png)

## 60-second demo

1. Open the [live app](https://porchlight-austin.vercel.app). Every listing shows a badge such as "Phone confirmed on source page · Tavily · 2:27 PM CT". The strip above the list summarizes all 18 sources.
2. Select **Help me choose** → **I'm behind on rent**. The guide reorders the list and puts Austin Public Health first.
3. Open **Austin Public Health** to see how to start, what to prepare and what to ask.
4. Under **Sources & updates**, select **Check with Tavily** to re-run Search and Extract against the city's pages and see a fresh timestamp.
5. Select **Check all sources with Tavily** to verify every listing at once. Results are shared and cached for ten minutes.
6. Save the resource, set a follow-up date and reload. The plan stays in your browser only.
7. Switch to **Español**. Every screen has an equivalent action.

## Run the standalone edition

Use Node 22.18+ or Node 24.

```sh
npm ci
npm run dev
```

Open [localhost](http://localhost:3000). Run `npm test` for the four fixture tests. Run `npm run build` followed by `npm start` for production. Deploy on a Node-capable Next.js host. The source-check API needs a server.

## Connect Tavily

You can open any provider, select **Connect Tavily** under **Sources & updates**, and use a key from the [Tavily dashboard](https://app.tavily.com/). The key stays in that tab’s memory, passes through the API route over the connection to your server and goes to Tavily over HTTPS. It is cleared on disconnect or page reload. Use HTTPS on a trusted host. Avoid capturing request bodies in any monitoring tools.

Alternatively, set `TAVILY_API_KEY` in the server’s environment, or in an untracked `.env.local` for local use. Restart after setting it. Do not give the key a public prefix. The hosted private edition uses a Worker secret of the same name.

The server accepts only a reviewed service ID and optional key. It calls [Tavily Search](https://docs.tavily.com/documentation/api-reference/endpoint/search) with preset queries and allowed domains. [Tavily Extract](https://docs.tavily.com/documentation/api-reference/endpoint/extract) reads the curated URLs. A match means a listed phone number appeared somewhere on one of the source pages. Search result titles are suggestions for review. They cannot establish that a shelter is open, decide eligibility, or change a listing. No resident search text, GPS position, plan or documents go to Tavily.

Without a key, **Check provider page** uses a direct server fetch. Sites that block automated traffic, redirect or time out can return an unavailable result. The curated instructions and source links remain usable. Credentials were unavailable during development, so tests exercise simulated Tavily responses and real provider pages separately.

## Maintain the listings

Edit both languages in `lib/resources.ts`. Review the exact provider, dates, contact method, ZIP restrictions, address and both sources. Pin coordinates use latitude followed by longitude. No third-party tile service is called. When moving to another city, replace the web Mercator extent and labels in `app/Map.tsx`, the map artwork and the suggested routes in `app/page.tsx`.

To audit the standalone edition, the following commands check one entry, check all sources directly, or run a paid-credit Tavily check for one entry.

```sh
npm run audit:sources -- rent
npm run audit:sources
npm run audit:sources -- rent --tavily
```

Running with `--tavily` requires a server key and consumes credits. Review failures and conflicts manually before changing the directory. No automatic background billing or scheduled crawl is enabled.

## Privacy and limits

Bookmarks, follow-up dates, statuses and language live in browser storage. Anyone using that browser profile can see them. Use the trash icon to remove an entry. A plan does not create a city request, reserve a bed or send reminders. For a public installation with a shared key, add authentication or a shared rate limiter and a spending cap. Limits use Upstash Redis when `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or the Vercel `KV_REST_API_*` equivalents) are set, and fall back to per-process memory otherwise. Have participating agencies review the content and Spanish translation before public rollout.

## Map and type

- Basemap derived from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via [OpenFreeMap](https://openfreemap.org/) with [OpenMapTiles](https://openmaptiles.org/). OpenStreetMap data is available under [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). The basemap is a rendered SVG with US Census TIGER/Line 2025 Travis County local streets.
- Service points come from [Austin’s address dataset](https://data.austintexas.gov/Locations-and-Maps/Addresses/9s7j-tygf). Pins for nearby services may be offset. Confirm admission rules before travel.
- DM Sans and Fraunces are distributed with the SIL Open Font License in `public/fonts`. Interface icons are provided by Lucide.

## Publish your own private GitHub repository

Open Terminal in this unzipped folder and run `bash publish-github.sh`. The script requires Git and [GitHub CLI](https://cli.github.com/). If you use Homebrew, `brew install gh` installs GitHub CLI. It will prompt you to sign in if needed, show the account and files, then ask before creating a private repository called `porchlight-austin`. It does not connect to the original Manta project. If you have an existing destination repository, skip this script and use its remote instead.

Keep your actual Tavily key in `.env.local`. Only the blank example should be committed.
