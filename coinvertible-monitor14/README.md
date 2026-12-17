# CoinVertible Dashboard

> **Version: v14** (2026-12-17) - shown in Diagnostics (gauge icon, bottom of the sidebar).
> `HANDOFF.md` is for whoever continues the development (working rules, decisions, state of the project).

A website, with no server, that shows live data on SG-Forge's stablecoins **EURCV** and **USDCV**: supply on every chain and EURCV's place among the EUR stablecoins, recent mints and burns, Morpho lending, Uniswap pools and DEX aggregators, and Coinwatch market-making data. Everything is read by your own browser, directly from public blockchain nodes (RPCs) and a few public APIs.

---

## Start here (no coding needed)

### What you see

| Page | What it shows | Where the data comes from |
|---|---|---|
| **CoinVertible / Monitoring** | Supply of EURCV and USDCV, chain by chain, with its history; **EURCV vs EUR stablecoins** (market share, size of the EUR stablecoin market, the top 5 with the gap to EURCV and the change over 30 days); the 30 most recent mints and burns (Ethereum, Base, Solana), filterable by chain | Blockchains (public RPCs); history and other stablecoins: DefiLlama; Canton: CoinGecko |
| **CoinVertible / Coinwatch** | Per token: volume, depth, spread, market makers; Exchanges tab (click an exchange for its pairs), Market makers tab (click an exchange row: its detail opens beside the list, or under the row on a narrow screen); Trading pairs (every pair and its market makers, Excel export) | Coinwatch API, with a personal key |
| **DeFi / Morpho** | EURCV vaults (Main Vault card) and EURCV lending markets, on Ethereum and Base, filterable by chain | Blockchains (numbers), Morpho API (names, logos, histories) |
| **DeFi / Uniswap** | Our pools (price, peg, TVL, volume), one page per pool (liquidity, depth, impact, LP positions), and the Aggregators section | Blockchains, GeckoTerminal (24 h volume) |

Small things to know:
- **Health** (left menu, under the pages): one line per data source of the page you are on, with a coloured dot (green = fresh, orange = late or partial, red = failing) and the age of its last value. Hover a line for the details (block number, endpoints, error). With the menu folded, only the dots stay.
- A **red dot** next to a value means it could not be read: hover it for the reason. Everything that needs attention is also listed in **Diagnostics** (gauge icon at the bottom of the menu; a red badge means something is wrong).
- An **(i)** next to a title explains the figure: what it is, how it is computed, who provides it.
- **Open / close a token** (Monitoring): the small button at the top right of a token's card folds it into a compact band (same figures, less room) and back. Your choice is kept in your browser.
- **Customize layout** (grid icon at the top right): move, resize or hide the blocks of a page; the layout is kept in your browser, one per screen size. "Reset" in the toolbar (or "Reset layouts" in Settings) brings back the default.
- The sun / moon icon switches light and dark mode; the sliders icon opens the **Settings** (your own RPC endpoints, "Clear local cache", "Reset layouts").

### Still in progress

| Topic | State |
|---|---|
| **Canton supply (USDCV)** | Temporary method: Canton = total published by SG-Forge (via CoinGecko, updated once a day) minus every chain read on-chain. Orange dot on the Canton row. |
| **USDCV on Base** | Not deployed yet: its address is empty in `config.js`. As soon as it is filled, USDCV is read on Base (supply, mints / burns). |
| **Uniswap on Base** | Not supported yet: the Uniswap page reads Ethereum pools only. Base pools need a code change, described in section 13 "Extending". |
| **Morpho on Base** | Ready; Morpho has no EURCV vault or market on Base yet, so the Base buttons show nothing for now. Base vaults / markets can be whitelisted in `config.js` once they exist. |
| **Stablecoin logos** | Logos of the other EUR stablecoins: the files listed in `config.js` (`logos.stablecoins`) if you add them to `logos/`, else DefiLlama's icon (`icons.llamao.fi`, not tested behind the corporate proxy), else the initials. |
| **Coinwatch depth by level** | The market maker detail splits liquidity at 1, 5, 10, 50 and 100 bps from mid. The Coinwatch API documents only 50, 100, 150, 200 bps: levels it refuses are left out (a note says so). |
| **Coinwatch, to check with the real data** | Amounts are shown in the token on every dashboard (BTC and ETH pairs included): the BTC / ETH dashboards are read in USD and divided by the token's price (see section 7, Units); the Volume 24h figure is the sum of the venues; the Excel export lists every market maker of each pair. Compare with the Coinwatch website once real data is in. |
| **Solana endpoints** | PublicNode works. Solana Vibe Station could not be reached from our tests (may work from the office network); Solana Tracker now requires a key (disabled). Test them with `rpc-tester.html`. |
| **Uniswap LP history** | Needs NOWNodes (the only free endpoint serving very large log ranges). If it is down, LP positions show "History unavailable". |
| **Address names** | Addresses are shown shortened unless they are in `known_addresses.json` (e.g. the two Solana accounts that appear in every mint / burn: `A6r1Nr...yUYF` burns, `HuDdpa...cSHb` receives mints). |

### Frequently asked questions

Every answer below is a change in `config.js` (or a file to drop in `logos/`): open the file, change, save, upload, reload the page. `config.js` is a plain text file with a comment above every setting. A line starting with `//` is ignored: that is how to switch an entry off without deleting it.

**How do I add a new chain (an EVM chain such as Arbitrum)?**
1. In `chains`, copy the `base` block, rename it (e.g. `arbitrum`), set `label`, `chainId`, `explorer`, and its `endpoints` (test them first with `rpc-tester.html`, which prints the lines to paste).
2. In `frequency.chains`, add `arbitrum: 12` (seconds between two reads).
3. In `tokens`, add `arbitrum: { address: "0x...", decimals: 18 }` under each token deployed there.
4. Optional: its logo in `logos.chains` (and the file in `logos/`).
The supply, the Health line and Morpho (if listed in `morpho.chains`) follow by themselves. Mints / burns and Uniswap on a new chain need a small code change (section 13).

**How do I add a token on a chain it was not on (e.g. USDCV on Base)?**
Fill its address in `tokens.USDCV.deployments.base.address`. An empty address (`""`) means "not deployed": it is ignored.

**Why are the BTC/EURCV and ETH/EURCV amounts in EURCV?**
Every amount of the Coinwatch pages is in the token (EURCV for EURCV pairs, USDCV for USDCV pairs), so the pairs can be added up. Coinwatch offers amounts only in USD or in the pair's base asset, and the base asset of BTC/EURCV is BTC: those dashboards are read in USD and divided by the token's USD price (section 7, Units). To change it for one dashboard: `coinwatch.amountsIn` in `config.js`.

**How do I add a Uniswap pool?**
In `uniswap.pools`, add `{ slug: "eurcv-xyz", label: "EURCV/XYZ", version: "v3", address: "0x...", createdBlock: 12345678 }` (v4 pools: `id` instead of `address`). The comments above the list explain each field. Ethereum only for now.

**How do I show / hide a Morpho vault or market?**
- Show (whitelist): add `{ chain: "ethereum", address: "0x...", whitelist: true }` in `morpho.vaults`, or `{ chain: "ethereum", id: "0x...", whitelist: true }` in `morpho.markets` (a market is identified by its id: several markets share a name).
- Hide: put `//` at the start of its line. It then appears only under "Show more".
- Main Vault: `morpho.mainVault` (an address, or `null` for the largest deposits).

**How do I add an RPC endpoint, or remove one?**
Test it with `rpc-tester.html` (open it on the PC that uses the dashboard), copy the line it prints into `chains.<chain>.endpoints`. To remove one, put `//` at the start of its line. Never use an endpoint with an API key in its address.

**How do I add or change a logo?**
Drop the file in `logos/` (svg, png, webp or jpg, any size) and put its name in the right list of `logos`: `tokens`, `chains`, `exchanges`, `marketMakers`, `aggregators`, `stablecoins` (other EUR stablecoins, by their DefiLlama id), `brand`.

**How do I give an address a name?**
In `known_addresses.json`: `"0xabc...": { "label": "Treasury" }` under the right chain.

**How do I change what the EUR stablecoin comparison shows?**
`monitoring.compare`: `show` (rows of the table, 5), `doubleFactor` (the "unreleased" rule, 2), `issuers` (name under a ticker). New EUR stablecoins appear by themselves: nothing to add.

**How do I add a Coinwatch dashboard (e.g. a new pair family)?**
Add its slug to `coinwatch.tokens.<token>.dashboards`. Its pairs are merged with the others.

**How do I share the Coinwatch key with everyone?**
`coinwatch.apiKey` (not recommended: `config.js` is readable by anyone who opens the site). Left empty, each user types his own once.

**How do I refresh more or less often?**
`frequency` (seconds per chain or API). Lower = more requests; the public endpoints have limits (section 11 gives the counts).

**A block of a page is gone, or the page looks rearranged.**
Customize layout (grid icon, top right) -> "Hidden" to show a block again, or "Reset". Settings -> "Reset layouts" resets every page.

**Something is red.**
Hover the red dot or the Health line, then open Diagnostics. "Clear local cache" in Settings forces everything to be read again.

### Quick reference (`config.js`)

| I want to... | Where in `config.js` | What to do |
|---|---|---|
| Use another RPC endpoint | `chains.<chain>.endpoints` | Test it first with `rpc-tester.html` (it prints the line to paste). Never use an endpoint with an API key in its URL. |
| Switch a chain on / off | `chains.<chain>.enabled` | `true` / `false` |
| Add a token on a chain | `tokens.<token>.deployments.<chain>.address` | The contract address. Empty `""` = not deployed (ignored). |
| Show / hide a Morpho vault or market | `morpho.vaults`, `morpho.markets` | `whitelist: true` entries are always shown; others under "Show more". |
| Add a Uniswap pool (Ethereum) | `uniswap.pools` | `{ slug, label, version, address (v2 / v3) or id (v4), createdBlock }` |
| Add or change a logo | `logos` + the `logos/` folder | File in `logos/`, its name in the right list. |
| EUR stablecoin comparison | `monitoring.compare` | `show`, `doubleFactor`, `confirmDays`, `issuers`, `remoteLogos` |
| Mints / burns: how many, how far back | `mintBurn` | `show` (30) and `lookbackHours` (24). |
| Coinwatch dashboards of a token | `coinwatch.tokens` | `company` and `dashboards` (`null` = default dashboard, then `"btc-eurcv"`, `"eth-eurcv"`...). |
| Coinwatch liquidity charts | `coinwatch.depthBands`, `depthBandsDays`, `depthBucketHours` | Levels (bps), days shown (7), hours per bar (4). |
| Show / hide the Trading pairs tab | `coinwatch.pairsTab` | `"public"`, `"private"` (after the key) or `"hidden"`. |
| Colour of an exchange in the Coinwatch chart | `coinwatch.exchangeColors` | `{ Kraken: "#7132F5" }`. Otherwise the colour of its logo is used. |
| Which market makers are "ours" | `coinwatch.ourMarketMakers` | List of names; empty = all of them. |
| Refresh more or less often | `frequency` | Seconds per chain / API. |

### Try it on your computer

The site must be served (opening `index.html` directly from the disk does not work):

```bash
python3 -m http.server 8080        # in the folder, then open http://localhost:8080
```

On GitHub Enterprise Pages: put the files at the root of the repository, Settings -> Pages -> "Deploy from a branch", root folder.

---

## 1. Files

| File | Role |
|---|---|
| `index.html` | Page shell and all the CSS (inline) |
| `config.js` | All configuration (chains and endpoints, frequencies, tokens, Morpho, Uniswap, aggregators, Coinwatch, mints / burns, logos) |
| `known_addresses.json` | Address -> name |
| `app.js` | All the code: one ES module, numbered sections, no dependency |
| `rpc-tester.html` | Tests RPC endpoints from the browser and prints them in the `config.js` format (section 4.2) |
| `tests.mjs`, `tests-aggregators.mjs` | Developer tests (not needed on the site) |
| `README.md`, `HANDOFF.md` | This document; the hand-over notes |

Folders (binary files, uploaded as they are):
- `logos/` - the files named in `config.js` -> `logos`. A missing file shows a monogram; a local logo missing under its extension is also tried as `.svg`, `.png`, `.webp`, `.jpg`, `.jpeg`. Morpho collateral and curator logos come from the Morpho API.
- `fonts/` - `Geist-Variable.woff2` and `GeistMono-Variable.woff2` (SIL OFL); without them the fonts load from jsDelivr, then the system font.

Code files (`index.html`, `config.js`, `app.js`, `rpc-tester.html`, tests) are pure ASCII: other characters are written `\uXXXX`, so copying them between machines cannot alter them. Save every file as UTF-8.

## 2. Run, test, deploy

```bash
python3 -m http.server 8080                  # http://localhost:8080 (ES modules do not work from file://)
node tests.mjs                               # unit tests: decimals, ABI, Morpho / Uniswap maths, routes, config,
                                             #   Solana mint / burn parsing, Coinwatch merges, daily bars, depth bands, .xlsx,
                                             #   EUR market (doubling rule, glitches, ranking), chart scale, widget grid packing
node tests.mjs --live                        # + one live read of every module (Ethereum, Base, Solana, Stellar, XRPL, DefiLlama)
node tests-aggregators.mjs                   # Aggregators: 6 real transactions as fixtures
node tests-aggregators.mjs --live            # + the last 24 h read from the RPCs, invariants checked
# behind a proxy: NODE_USE_ENV_PROXY=1 node ... (and NODE_EXTRA_CA_CERTS=<ca bundle> if it intercepts TLS)
```

`config.js` is loaded first (it defines `globalThis.CV_CONFIG`), then `app.js`. Sections of `app.js` (search the number):

```
 1-10  CORE     utilities, exact decimals, localStorage, request accounting, RPC pool, config loader,
                address labels, results store, cross-tab coordination, scheduler
11-15  CHAINS   EVM ABI codec, EVM adapter (multicall batching, merged logs), Solana, Stellar, XRPL
16-22  MODULES  16 base class, 17 monitoring.supply, 17b monitoring.supplyHistory, 17c monitoring.eurMarket,
                18 monitoring.mintburn (EVM and Solana readers), 19-21 Morpho maths / discovery / module
                (one reader per chain), 22 Uniswap (v2 / v3 / v4), 22c Aggregators,
                22b Coinwatch (data service + merge helpers, not a scheduled module)
23-24  UI       formatting, icons, logos, colours, .xlsx writer, tooltip; 23b widget grid (layout maths);
                shell, Health, Customize mode, pages, charts, dialogs
25     MAIN     createApp(), parseRoute(), boot()
```

## 3. Interface

- **Layout.** Sidebar (logo 36 px high; collapsible to an icon rail, remembered; drawer on mobile): navigation, then **Health**, then the theme / Settings / Diagnostics buttons. Top bar: breadcrumbs, "Updated Xs ago" with a status dot, a refresh button, the Customize layout button. Content up to 1,640 px wide.
- **Menu.** Pages not shown are muted (text and icon); hover brings them to full colour, with no background. The page shown is in full colour, slightly bolder, with a thin red line under its name (as wide as the name); with the menu folded, the line is under the icon. Nothing moves when changing page; keyboard focus has its own outline.
- **Refresh button.** Same shape at rest. While the page's data is being fetched, the icon turns and takes the foreground colour, the status dot breathes and the tooltip lists what is being read ("first read of Solana", "3 Coinwatch charts"...). It shows after 250 ms (a quick answer does not flash) and stays at least 600 ms, then the icon finishes its turn and stops. The text becomes "Fetching data..." after a click, or while nothing has been shown yet; otherwise "Updated Xs ago" stays (background reads). A click re-reads every source of the page (Coinwatch: its charts on screen, past the cache).
- **Health (sidebar).** Under a thin line below the navigation: "Health", then one row per source of the page shown (chains, Forge API, DefiLlama, Morpho API, GeckoTerminal, Coinwatch): status dot, name, age of its last good value; the tooltip gives the block / slot / ledger, the endpoints and errors per module. It follows the page. Folded sidebar: the dots only (tooltip = everything). The sidebar keeps the width of the longest source name of the configuration (an invisible copy of every name), so its width does not change from page to page and no name is cut.
- **Widget grid (every page).** Each page is a set of widgets placed on a 12-column grid (6 columns from 600 to 999 px wide, 2 below). The top-bar button "Customize layout" freezes the page and frames each widget: drag to move, drag the right / bottom edge to resize (double-click an edge: back to the default width / the content height), hide (eye) and show again ("Hidden" menu of the toolbar), "Reset". Keyboard: arrows move, Shift + arrows resize. Kept in `localStorage["cv-layout"]` (not removed by "Clear local cache"; Settings -> "Reset layouts"), one layout per page and per grid size (a size without its own layout is derived from another). Widgets never overlap: each one is placed right below the lowest widget already on its columns. A widget is never narrower than its minimum width; with a fixed height its table scrolls inside.
- **No staircase.** When a row of widgets no longer fits at their minimum widths (narrow screen, menu open), it is split into even lines that start at the left edge and reach the right edge, with equal widths per line: 4 cards -> 2 x 2 -> 1 column, 3 -> 1 + 1 + 1 (never 3 + 1). Widgets of one line also get the same height (the tallest). Order is kept. This applies to the default layout and to layouts derived from another screen size; a layout you saved for the current size is kept as you made it (only minimum widths are enforced). Widgets are placed with `left` / `top` (not a transform), so sticky content inside them works.
- **Themes.** Dark "Graphite" (default) and light "Paper", same structure: in `index.html`, one block of colour variables per theme (`--background`, `--card`, `--card-top`, `--foreground`, `--muted(-foreground)`, `--subtle-foreground`, `--border`, `--th-bg`, `--tag-bg`, `--seg-on`, `--peg`, `--sidebar`, `--nav-foreground`, palette `--s1..8`, depth bands `--band1..5`...), then one common structure block prefixed `html:is([data-theme], :not([data-theme]))`. The sidebar follows the theme; the brand logo has one file per theme (`logos.brand = { dark, light }`).
- **Type and colours.** Geist / Geist Mono, tabular figures; SG red `#E9041E`; success `#00884B`, error `#E40014`, warning `#FF700C`; radius 12 px; Lucide icons.
- **No banners.** Health in the sidebar, red dots with the reason on hover, Diagnostics for everything (request counters per endpoint / module / method, version, Coinwatch cache and dashboards, configuration errors).
- **Charts.** History charts: one SG-red line with a fading fill, hover crosshair. Multi-line charts: categorical palette `--s1..8`, or an explicit colour per line (Coinwatch venues: logo colour). Stacked bars (Coinwatch liquidity): amount scale on the right (no currency, round steps), one bar per 4 h; by pair: palette `--s1..8`, one fixed colour per pair (see section 7, Pair colours); by distance from mid: sequential ramp `--band1..5`, strongest next to the mid price. Hovering a bar shows a small table (rich tooltip).
- **Controls.** Segmented buttons (token switch, chain filters, periods, pair selector); filter menus (`ddMenu()`: logos, counts, disabled empty choices, check on the current one; Esc / outside click closes; while a menu is open the page is not rebuilt, so it never blinks; its opening animation plays once); "Show more" footers with a loading state; open / close buttons on the Monitoring token cards.

## 4. Configuration (`config.js`)

### 4.1 Chains and endpoints - `chains`

| Chain | Endpoints | Notes |
|---|---|---|
| Ethereum | NOWNodes (calls + logs, ranges up to 3M blocks: the only one used for the Uniswap LP history), Pocket, BlockMachine (logs of the last ~10,000 blocks), SwiftNodes, Nodies, Nodies POKT (logs up to 50 blocks), bloXroute x4, Stakely, BlockPI (calls only) | No endpoint with an API key. PublicNode and dRPC are blocked by the corporate proxy |
| Base | PublicNode (multicall 300, logs 50,000 blocks), Pocket (multicall 50, logs 10,000) | Blocks every 0.2 s: 24 h = 432,000 blocks |
| Solana | PublicNode (all methods; ~32 h of signatures per address), Solana Vibe Station | Solana Tracker now requires a key (commented out) |
| Stellar | SDF Horizon | |
| XRPL | xrplcluster.com, xrpl.link | `s1/s2.ripple.com` send no CORS header |

Endpoint fields: `id`, `url`, `maxRps` (token bucket), `weight`, and for EVM `capabilities` (`calls`, `logs`), `maxMulticallSize`, `maxLogRange`, `logDepth` (how far back logs are served), `maxBatch` (JSON-RPC batch size, 0 = none). The pool learns tighter limits at runtime. EVM chains also take `chainId`, `explorer`, `multicall3`, `confirmations` (calls at head - n), `logConfirmations` (logs stop at head - n) and `logOverlap` (mints / burns: blocks read again on each update, because a lagging node can return an incomplete list without error: 10 on Ethereum, 150 on Base).

**Private keys.** GitHub secrets reach GitHub Actions, never the page: a key put in `config.js` is readable by anyone who opens the site. If a private RPC is ever needed: a key restricted by origin at the provider with a spend cap, or each user pasting his own endpoint in Settings.

### 4.2 RPC tester - `rpc-tester.html`

Open it on the PC that uses the dashboard (same proxy, same browser rules). Per chain the list starts with the endpoints of `config.js`, then public candidates; edit it freely. "Test" checks each URL:

| Chain | Checks | Output fields |
|---|---|---|
| EVM (Ethereum, Base) | chain id, latency, Multicall3 with 1-500 sub-calls, `eth_getLogs`, largest range (50 ... 3M blocks), old logs, rate | `id, url, maxRps, weight, capabilities, maxMulticallSize, maxLogRange, logDepth` |
| Solana | `getSlot`, `getMultipleAccounts` (supply), `getSignaturesForAddress` (how many hours back) and `getTransaction` (mints / burns), rate | `id, url, maxRps, weight` |
| Stellar | Horizon root, `/assets`, quota header | `id, url, maxRps, weight` |
| XRPL | `server_info`, `gateway_balances`, rate | `id, url, maxRps, weight` |

`maxRps` is capped at 2 (shared corporate IP). The output gives each chain's `endpoints` block, best first, rejected URLs as comments with the reason.

### 4.3 Frequencies - `frequency`

```js
chains:   { ethereum: 12, base: 12, solana: 10, stellar: 20, xrpl: 20 },   // seconds, one loop per chain
apis:     { geckoterminal: 60, defillama: 3600, forge: 3600 },
modules:  { "monitoring.mintburn": { ethereum: null, base: null, solana: 20 }, "monitoring.eurMarket": { defillama: null },
            "uniswap.aggregators": { ethereum: 60 }, ... }
          // null or absent = the chain's interval; rounded up to a multiple of it
cacheTtl: { "morpho.discovery": 21600, "morpho.structure": 900, "token.roles": 86400, "defillama.supply": 21600,
            "defillama.market": 10800, "morpho.history": 21600, "aggregators.registry": 21600 },
behaviour: { pauseWhenHidden: true, skipIfSameBlock: true, shareAcrossTabs: true, staleAfterIntervals: 3 },
options:  { supplyOnlyOnMintBurn: false },
```

### 4.4 Tokens - `tokens`

Per token: `name`, `currency`, `defillamaId` (supply history) and `deployments` per chain: EVM `{ address, decimals }`, Solana `{ mint, decimals, program }`, Stellar `{ code, issuer, decimals }`, XRPL `{ currency, issuer }`. **A deployment with an empty address is a placeholder**, ignored until it is filled (USDCV on Base today). `tokens.USDCV.cantonFromForgeApi = { url, field, decimals }`: temporary Canton method (section 6b); `url: ""` removes the Canton row.

### 4.5 Mints and burns - `mintBurn`

`{ show: 30, lookbackHours: 24 }`: rows shown (all chains together) and how far back they are searched. Chains: Ethereum, Base and Solana, for every token deployed there. (Up to v12 this block was not read and the defaults applied; it is read since v13.)

### 4.6 Morpho - `morpho`

```js
asset: "EURCV",
chains: { ethereum: { morphoBlue, appUrl }, base: { morphoBlue, appUrl } },   // read when enabled and EURCV is deployed there
mainVault: null,                                                            // or a vault address
vaults:  [{ chain: "ethereum", address, label, whitelist: true, incentives: true }, ...],
markets: [{ chain: "ethereum", id: "0x...32 bytes", whitelist: true }, ...],
```

Whitelisted vaults and markets are always read; everything else discovered by the Morpho API goes under "Show more". `incentives: true` (Vault V2) reads the donation buffer and its runway. Market ids, not names, identify markets (several share a name, e.g. two `mGLOeuro / EURCV` with 77 % and 91.5 % LLTV: only the 91.5 % one is whitelisted).

### 4.7 Uniswap - `uniswap`

Whitelisted pools on Ethereum (today three v3: EURCV/EURC 0.01 %, EURCV/USDC 0.05 %, USDCV/USDC 0.01 %), each with `slug` (page address), `version` (`v2`, `v3` default, `v4`), `address` (v2 pair / v3 pool) or `id` (v4 pool id), `createdBlock` (start of the LP history), v2 `fee`, v4 optional `poolKey`. Token addresses, fee, tick spacing, symbols and decimals are read on-chain once.

| Key | Meaning |
|---|---|
| `oracles` | Chainlink feeds. EUR/USD: SVR feed first, classic feed when the SVR answer is missing, older than `maxAgeSec` or more than `maxDeviation` away. USDC/USD: one feed |
| `usdValue` | USD value per token: EURC and EURCV at EUR/USD (1 EURC = 1 EUR), USDC at USDC/USD, USDCV at 1 |
| `peg` | Peg target in USD: EURCV = EUR/USD, USDCV = 1 |
| `pegThresholdsBps` | Badge colour: green below 10 bps, amber 10-50, red above 50 |
| `depthBps`, `impactSizes` | Bands of the depth table; sale sizes of the impact table |
| `npm`, `tickLens`, `v4` | NonfungiblePositionManager, TickLens, v4 PoolManager / StateView / PositionManager |

### 4.8 Aggregators - `aggregators`

| Key | Meaning |
|---|---|
| `chain`, `token` | `ethereum`, `EURCV` |
| `historyDays` | history read on-chain and kept, in days (default 7, 1 to 30). Periods: 24h, 7d, and the whole history when it is another length |
| `receiptBatch` | receipts per JSON-RPC batch (40), capped by each endpoint's `maxBatch` |
| `backfillPauseMs` | beyond 7 days: pause between two days of history |
| `tradesShown` | rows of "Latest trades" (50) |
| `list[]` | `{ id, label, layer, contracts[], registry? }`; `layer` 1 = intents / solvers (UniswapX, CoW), 2 = routers (0x, Velora, 1inch, KyberSwap), 3 = RFQ liquidity (Bebop); `registry` (0x): the Deployer whose `ownerOf(feature)` / `prev(feature)` give the Settlers, read every `cacheTtl["aggregators.registry"]` |
| `walletContracts` | ERC-4337 EntryPoints: a tx sent there is the trader's own smart account |

Logos `logos.aggregators.<id>` (UniswapX uses `uniswap.svg`); colours = palette `--s1..8` in list order.

### 4.9 Coinwatch - `coinwatch`

| Key | Meaning |
|---|---|
| `url`, `apiKey` | API base; key `cw_...` (`""` = each user types his own once on the page, kept in his browser only) |
| `maxRps`, `cacheTtlSec` | 1.8 requests/s (the key allows 120/min); answers cached 6 h in the browser |
| `depthBps` | depth of the KPIs and tables (+/- 100 bps of mid) |
| `depthBands`, `depthBandsDays`, `depthBucketHours` | liquidity charts of a market maker detail: levels (`[1, 5, 10, 50, 100]` bps, cumulative), days shown (7), hours per bar (4) |
| `tokens` | per token: `company` (Coinwatch company slug) and `dashboards`: `null` = the company's default dashboard, then other dashboard slugs (`"btc-eurcv"`, `"eth-eurcv"`...). All are read and merged; amounts are in the token on every dashboard (section 7, Units). Optional `amountsIn: { "<slug>": "usd" or "base" }` forces the reading of a dashboard (`"default"` = the default one) |
| `ourMarketMakers` | names counted as "ours" (`[]` = the market makers of the markets list, or all of them when the list is empty) |
| `ignoreLabels` | dataset labels that are not a venue / market maker ("Remaining", "Other", "Total"...), matched on their first words |
| `spreadUnit` | `"percent"` (0.05 = 5 bps), `"ratio"` or `"bps"` |
| `volume24h`, `volumeBarsDays` | `"last"` (latest point of the rolling 24 h volume) or `"auto"`; daily bars in the Volume card (15) |
| `pairsTab` | Trading pairs tab: `"public"`, `"private"` (once a key is entered), `"hidden"` |
| `exchangeColors` | line colour per exchange (`{ Kraken: "#7132F5" }`); not listed = the colour of its logo |
| `markets` | optional list per token: exchange -> pair -> market makers (`[]` = none). Completes Coinwatch; not used by the Trading pairs tab |

### 4.10 Logos - `logos`

`favicon`, `brand` and `brandMark` (`{ dark, light }` or one file), `tokens`, `chains`, `nav` (sidebar icons), `marketMakers`, `exchanges`, `aggregators`, `stablecoins` (the other EUR stablecoins of the Monitoring comparison, keyed by DefiLlama id because tickers are not unique: two "EURR"). A stablecoin without a file (or whose file is missing) gets DefiLlama's icon `https://icons.llamao.fi/icons/pegged/<name>?w=48&h=48` (`<name>` = DefiLlama name, lower case, spaces as dashes; 404 when unknown), then its initials (`monitoring.compare.remoteLogos: false` skips the remote icon). Names coming from Coinwatch are matched to the keys as whole words, the earliest match first ("Uniswap v3 - Ethereum" gets the Uniswap logo; "Bit2Me" gets `bit2me.svg`).

### 4.11 Monitoring - `monitoring.compare`

```js
compare: { token: "EURCV", show: 5, doubleFactor: 2, confirmDays: 3, holdDays: 3, remoteLogos: true, issuers: { 50: "Circle", 254: "SG-Forge" } }
```

`token`: our token compared with its market (`null`: no comparison card). `show`: rows of the table, the token included. `doubleFactor`, `confirmDays`, `holdDays`: the unreleased rule (section 6.4). `issuers`: text under a ticker, by DefiLlama id (otherwise DefiLlama's name when it differs from the ticker).

### 4.12 Labels - `known_addresses.json`

```json
{ "ethereum": { "0xabc...": { "label": "Treasury", "type": "sgforge" } }, "base": {}, "solana": {}, "stellar": {}, "xrpl": {} }
```

EVM addresses are matched case-insensitively. Priority: this file > on-chain roles > Morpho vault names. Roles are read from the SmartCoin contracts (Registrar, Operations, Technical) and the redemption addresses seen in `RedemptionStarted`.

## 5. How a refresh works

```
Router -> visible page -> its modules -> Scheduler (one loop per chain / API)
                                            | tick: EVM -> 1 eth_blockNumber, block pinned
                                            v
                         Chain adapter: Multicall3 batches (all modules of the tick merged,
                         de-duplicated, same block) + merged eth_getLogs
                                            v
                         RpcPool: token bucket per endpoint, weighted round-robin, failover,
                         cooldown 5 s -> 5 min, Retry-After / RateLimit headers, learned limits, stats
                                            v
                         Store (+ localStorage cache) -> UI, and other tabs via BroadcastChannel
```

- **Only the visible page polls**, on the chains its modules use.
- **One tab polls per page**: the leader holds a Web Lock; other tabs on the same page receive the results.
- **Hidden tab = no request** (`pauseWhenHidden`).
- **Same block = skip**: a module whose chain head has not moved since its last run is skipped.
- **"Show more" is read only while open** (in any tab: open sections send a heartbeat to the leader).
- **Errors are classified** (`classifyRpcError`): rate limit (an explicit "rate limit" / "too many requests" message or HTTP 429 is always a rate limit, whatever the code), range too large, unknown cursor (`-32020`, Solana), method not supported, timeout, server. Each class has its own reaction: back off, split the range, restart from scratch, skip the endpoint, fail over.
- **Cached on reload** (browser storage, prefix `cv:v1:`): last results (shown as "cached" until refreshed), the EUR stablecoin snapshot (`eurmarket:v1`, a few KB), mint / burn events and cursors per chain, Morpho discovery / structure per chain, block timestamps, token roles, incentive buffer samples, Uniswap LP history, aggregator trades, Coinwatch answers (and refused requests), logo colours, Morpho deposits histories.
- `render()` rebuilds the page from the store on every change and every 5 s. On a page of widgets only the widgets whose HTML changed are replaced (the grid, the frames and the other widgets stay), then the grid is placed again (`applyLayout()`: widths from the columns, heights from the content, packed). Nothing is rebuilt while a filter menu is open or while the layout is being customized.

## 6. Monitoring

### 6.1 Supply

Issued supply, everything counted:

| Chain | Method |
|---|---|
| Ethereum, Base | `totalSupply()` in Multicall3 (decimals checked once) |
| Solana | `getMultipleAccounts([mints], jsonParsed)` -> `supply` (one call, Token-2022) |
| Stellar | Horizon `GET /assets?asset_issuer=` -> sum of `authorized`, `authorized_to_maintain_liabilities`, `unauthorized`, `claimable_balances_amount`, `liquidity_pools_amount`, `contracts_amount` (a classic asset has no supply on-ledger) |
| XRPL | `gateway_balances` on the issuer, validated ledger -> `obligations` |

A total missing a chain is flagged partial (red dot next to it). Per token: the total, its daily history (DefiLlama `GET /stablecoin/{254, 307}`, issued = `circulating + unreleased`, refreshed every 6 h), then one row per chain with its share. The last point of the history curve is the total shown above it (a large mint today never contradicts the curve). The EURCV contract on Base is a native SmartCoin deployment (minted on Base, not bridged): its supply is added to the others without double counting.

**Open / closed.** Each token can be shown as a detailed card (total, history, the chain table) or a compact band (total, the same history with the same hover, every chain with amount, share and its red / orange dot). Button at the top right of each; kept in `localStorage["cv:v1:tokopen"]`; default: the compared token (EURCV) open, the others closed. Both forms show the same data and the same alerts. Arrangement inside the "Total supply" widget:
- EURCV open: its card and the comparison card side by side, same height (the comparison table spreads its rows over the extra height);
- EURCV closed: its band, then the comparison card on the full width;
- any other token: full-width band (closed) or full-width card (open; total and history on the left, chain table on the right when wider than 900 px);
- narrow widget (< 900 px): everything stacks, in the order EURCV, comparison, USDCV.
A band places any number of chains on aligned columns (150 px minimum each) and wraps to new lines; the curve keeps its own slot (its hover unfolds inside it and never moves the rest).

### 6.2 Canton (USDCV, temporary)

Canton has no public RPC. Its supply = **the total supply published by SG-Forge - every chain read on-chain**, never below 0 (a negative difference is shown as 0 and explained). The total is read from `cantonFromForgeApi.url`: CoinGecko `GET /api/v3/coins/usd-coinvertible`, `market_data.circulating_supply` (CoinGecko's figure comes from the Forge API, which sends no CORS header). Polled every hour (`frequency.apis.forge`), stale after 3 days. Orange dot on the row: its tooltip gives the source, the fetch age and the published total. Its Health line is labelled "Forge API".

### 6.3 Mints and burns (Ethereum, Base, Solana)

The 30 most recent (`mintBurn.show`) of every token, all chains merged by time, 10 rows visible then scroll. Buttons next to the title filter by chain (All / Ethereum / Base / Solana, kept per browser). The (i) next to the title explains the rules below. A chain still reading its first window says so above the table; a chain that failed says why.

**Window.** Events are searched over the last 24 h (`mintBurn.lookbackHours`). With fewer than 30 events, the list shows what there is. A chain whose last read is older than the window restarts from an empty list, so that there is never an invisible gap.

**Ethereum and Base** (SmartCoin contracts):
- Mint = `Transfer(0x0 -> recipient)`; burn = `Transfer(x -> 0x0)`. Two `eth_getLogs` per read (a topic filter cannot OR two positions), both tokens in one request.
- First read: newest window first (50,000 blocks, split by the adapter to each endpoint's range), until the 24 h bound or 30 events per token. Then each tick reads `(cursor - logOverlap, head - logConfirmations]`: a lagging node can return an incomplete list without error, so the last blocks are read twice; events are de-duplicated by `chain:tx:logIndex`.
- Block time is measured (timestamp of head and of head - 1000), so the 24 h bound is right on Base (0.2 s blocks) as on Ethereum (12 s).
- **Burn attribution (Ethereum).** The holder's tokens reach the registrar before the burn: EURCV emits `RedemptionStarted(holder -> redemption address)` then `Transfer(holder -> registrar)`; USDCV only the transfer. A burn is shown under the latest unmatched `RedemptionStarted` with the same token and amount; otherwise the latest unmatched transfer to that token's registrar with the same amount; otherwise the registrar. The note next to the address says which. Attribution may look up to 7 days back, with filters on the registrar only (12 windows at most), even though burns themselves are only searched over 24 h.
- Timestamps from `blockTimestamp` in the logs, else `eth_getBlockByNumber` (cached).

**Solana** (Token-2022, no event logs):
- `getSignaturesForAddress(mint)` lists the transactions that touch the mint (paginated with `before`; PublicNode keeps ~32 h), then `getTransaction(signature, jsonParsed)` once per signature. Only the `mintTo`, `mintToChecked`, `burn` and `burnChecked` instructions of that mint are kept (top-level and inner instructions). **A transfer is never a burn.**
- The address shown is the owner of the token account (from `meta.postTokenBalances` / `preTokenBalances`), not the token account.
- The first read runs in the background (4 transactions in parallel, stops at 30 events): the Solana tick is not blocked. Then every 20 s (`frequency.modules["monitoring.mintburn"].solana`): new signatures since the newest known (`until`); a transaction not visible yet is retried on the next pass, 5 times at most. If the node does not know the cursor (`-32020`), the latest signatures are read without it and those already known are skipped.
- Signatures already analysed in the window (transfers included) are remembered, so a reload reads none twice.

### 6.4 EURCV vs EUR stablecoins

Card next to the EURCV card (`monitoring.eurMarket`, section 17c; `monitoring.compare` in `config.js`).

**What it shows.** Header with an (i) (sources, the unreleased rule, EURCV counted on-chain). Two figures: **EURCV market share** (its rank and the number of EUR stablecoins tracked under it) and **EUR stablecoin market** (total in EUR; under it the share of the world stablecoin market and that market's size in USD). Then the table: token (rank, logo, ticker, issuer), supply in EUR (share of the EUR market), gap vs EURCV (signed, and the size ratio), change over 30 days (amount and %; green up, red down, neutral at 0; none for a token younger than 30 days). Sorted by supply; the top `show` (5) with EURCV at its real rank and highlighted; EURCV out of the top: the top 4, a "N more" line, then EURCV with its rank. A token whose unreleased is not counted has an orange `*` and says so on hover. In a narrow card the gap and the change are shown compact (`-936.2M`, full value on hover) and the issuer line is hidden.

**Sources.** EURCV: the on-chain total of the EURCV card (every chain), used everywhere (its row, gaps, rank, share, EUR market, world share). DefiLlama tracks EURCV late: its value is dropped, never added. A partial on-chain total (a chain unreadable) makes every figure that depends on it partial too (red dot), never a silent switch to DefiLlama. Only EURCV's point 30 days ago comes from DefiLlama (public RPCs do not guarantee old blocks). Others, from `stablecoins.llama.fi` (one snapshot every `cacheTtl["defillama.market"]`, 3 h):
- `GET /stablecoins?includePrices=true`: discovery (`pegType` = `peggedEUR`, `deadFrom`) and the world market. Amounts in **USD**, even for EUR tokens; no `unreleased`.
- `GET /stablecoin/{id}` for each active EUR token (3 at a time, ~1 MB compressed in all): amounts in **EUR**. `currentChainBalances` = circulating now (hourly, like the list); `tokens[]` = daily points (00:00 UTC) with `circulating` and `unreleased`. Only a summary per token is kept.
- Tokens are identified by their DefiLlama id (two `EURR`: StablR 239, Revolut 436). A new `peggedEUR` token enters the market by itself (and the table if it is large enough), with DefiLlama's icon or its initials: nothing to configure. Discontinued tokens (`deadFrom`: EURT, VEUR, EURD on 2026-12-16) are out of the ranking, the count and both totals.

**Total supply** = circulating + unreleased (as EURCV's on-chain total counts every minted token). **Unreleased rule**: when adding the unreleased would more than double the supply (`circulating + unreleased > doubleFactor x circulating`), only the circulating is counted. It covers stocks created in advance (EURQ: 10,000 billion; REUR: 4.985 billion). Decided on the daily points (`eurDecision()`), never an hourly figure against yesterday's:
- excluded from the first daily point over the limit; counted again only after `confirmDays` (3) points in a row under it (no daily flip-flop);
- a missing or zero circulating, or an unreleased missing / dropped to zero after a real value, does not change the decision: the last known value is used for `holdDays` (3) points (after that a zero unreleased is taken as real);
- the current decision applies to both dates of the 30-day change (no false change);
- EURCV is not subject to the rule (its on-chain total counts every minted token, distributed or not).

```
EUR market   = EURCV on-chain + sum of the total supply of the other active EUR stablecoins
share        = supply / EUR market            gap = supply - EURCV on-chain        ratio = supply / EURCV
EUR in USD   = EUR market x EUR/USD           EUR/USD = list USD / details EUR, same tokens, same snapshot
world        = circulating USD of the active non-EUR stablecoins + EUR in USD (non-EUR: circulating, the list has no unreleased)
30 days      = supply now - supply at today 00:00 UTC - 30 days (DefiLlama daily point); EURCV: on-chain now - (circulating + unreleased) then
```

If DefiLlama cannot be reached, the card says so; the supply cards and the mints / burns stay.

## 7. Coinwatch (CoinVertible/Coinwatch)

Coinwatch public API (`https://coinwatch.co/api/v1`, Bearer key `cw_...`, CORS open, `RateLimit-*` headers exposed). **The data is confidential**: a note at the bottom of the page says so.

**Key.** `coinwatch.apiKey`, or each user types his once (kept in `localStorage["cv-coinwatch-key"]`, not removed by "Clear local cache"; "Forget the API key" at the bottom of the page). The key form links to `https://coinwatch.co/settings/api_keys`. A refused key (401) brings the form back with Coinwatch's message.

**Several dashboards, one market.** A token's pairs can be spread over several Coinwatch dashboards (`coinwatch.tokens.<token>.dashboards`): the default one, plus `btc-eurcv` / `eth-eurcv` (EURCV) and `btc-usdcv` / `eth-usdcv` (USDCV) for the BTC and ETH pairs. Every chart is asked on each dashboard and the answers are merged as one market: amounts are summed, spreads are volume-weighted, time series are aligned on their timestamps. An exchange present in two dashboards is one row.

**Units.** Every amount (volume, depth) is shown in the token: EURCV for the EURCV pairs, USDCV for the USDCV pairs, BTC and ETH pairs included. The API offers two units only: `denomination=usd` (default) and `denomination=baseAsset`, the base asset being the first asset of the pair (BTC for BTC/EURCV).
- **Default dashboard** (the token's own pairs, EURCV/EUR, EURCV/USDT...: the token is the base asset) and a dashboard whose slug starts with the token (`eurcv-...`): read with `baseAsset`, used as is.
- **Other dashboards** (`btc-eurcv`, `eth-usdcv`...: the token is the quote): read with `denomination=usd` (always sent explicitly), then divided by the token's USD price as Coinwatch counts it: on the default dashboard, the 30-day venue volumes in USD divided by the same volumes in the token (a volume-weighted price: about the EUR/USD rate for EURCV, about 1 for USDCV). Until that price is known, those amounts count as loading; if it cannot be read, a red dot says why.
- `coinwatch.amountsIn` forces one dashboard to `"usd"` or `"base"`.
A dashboard that does not exist (404) is skipped and listed in Diagnostics.

**Token pages** (`/eurcv`, `/usdcv`). Four KPIs, each with an (i) giving its definition and source:
- **Volume 24h**: Coinwatch volumes are **rolling 24 h totals** (each point = the volume of the 24 hours before it). The big number is the **sum of the venues' latest points** (`volume-by-exchange`), so it equals the total of the Exchanges tab. Bars: one per UTC day, the last `volumeBarsDays` (15); a day's bar is the venues' rolling value at the next midnight UTC (= that day's full volume), summed; a day without data is grey.
- **Depth +/-100 bps**, with the share provided by our market makers.
- **Average spread 24h**, volume-weighted.
- **Active market makers**, with their logos.

Then two tabs:
- **Exchanges** (first): one row per exchange (logo, volume 24 h, spread, depth, share of "our market makers"). **Click an exchange** (chevron) to show its pairs under it (volume, share of the exchange's volume, spread, depth); they are asked only then. Chart "Depth +/-100 bps by venue (30d)": 8 lines max (the smallest summed as "Other"), each exchange in the colour of its logo.
- **Market makers**: one group per market maker (logo, number of exchanges, total volume, volume-weighted spread, total depth), then one row per exchange, with a chevron (as in the Exchanges tab). The (i) of the Volume column explains that the market makers of an exchange can add up to more than the exchange's volume: two market makers trading with each other are both counted.

**Market maker detail** (click an exchange row; the whole row is clickable, Enter / Space from the keyboard). One detail at a time.
- **Arrangement, from the width of the widget** (not of the screen):
  - from about 960 px: the table becomes a compact list on the left (name, volume, then spread and share of venue depth; the open row has a neutral background and a bolder name) and the detail takes the rest of the width. The list stays in view while the page scrolls (sticky) and scrolls by itself when taller than the screen. The two liquidity charts are side by side when each has about 440 px (title and selector on one line, legend on one line), else stacked.
  - narrower: the detail opens under the clicked row (chevron down, slightly different background); below 640 px rows are compact and nothing scrolls sideways.
  - a margin around each limit (920-960 px, 640-660 px, 16 px for the charts) avoids flip-flops while resizing.
- **Header**: "Market maker on Exchange" with both logos and a Close button; then three figures equal to the row: Volume 24h, Average spread 24h, Share of venue depth.
- **Pairs** of that market maker on that exchange: its own volume on the pair, the pair's total volume, its share, its spread (compact on a phone).
- **Two charts**, one bar per `depthBucketHours` (4 h, average of the points in it) over `depthBandsDays` (7 days), amount scale on the right (in the token, no currency):
  - **Liquidity by pair**: each pair's depth within the widest level (100 bps), stacked by pair. Hover: a table pair / amount, and the total.
  - **Liquidity by distance from mid**, one pair at a time (selector: buttons, or a menu when there are many pairs): the depth split into bands 0-1, 1-5, 5-10, 10-50, 50-100 bps. Coinwatch's levels are cumulative (100 bps = everything between 0 and 100 bps), so each band is the difference between two levels. Hover: a table band / amount / **Total** (from the mid price down to that band = the depth at its upper level).
  - Band colours are fixed per level (the same ramp for every pair). Levels the API refuses are left out with a note (the API documents 50, 100, 150 and 200 bps); a level that failed for another reason says so and is retried.
  - Tooltips follow the bar, stay inside the screen and open on a tap (touch screens).
- **Spread by pair** over 30 days, in the pairs' colours.
- **Pair colours.** One pair = one colour across the whole detail, kept in the browser (`cv:v1:paircolors`) so it does not change with the volumes and stays the same from one exchange to the next. Two pairs shown together never share a colour; beyond 8 pairs, the smallest are grouped as "Other (n)" in grey.
- **Motion.** Opening: the list narrows while the detail takes the freed room (240 ms); another row: the list does not move, only the detail's content fades in; closing: the reverse (180 ms). The clicked row stays under the pointer. Close, a second click on the row, or Esc closes and gives the focus back to the row. A refresh, a data update or a change of pair does not replay any of it, close the detail, or move the page; while data is slow, the header shows at once and the blocks keep their height. "Reduce motion" (system setting): instant.
- **Fixed height** (Customize layout): the list and the detail scroll separately, the detail header (and Close) stays visible. Otherwise nothing scrolls inside: the page does.
- If the market maker's volume equals the venue's volume on every pair (the API giving a total instead of the market maker's share), Diagnostics warns.

**Where the "MM" numbers come from.** Market maker figures (volume, depth, spread by market maker) come from the exchange API keys that each market maker shares with Coinwatch; venue totals come from the exchanges' public data. The tooltips say so.

**Trading pairs** (`/pairs`, third item of the token switch). **Built from Coinwatch** (not from the markets list): every pair Coinwatch reports, for both tokens and all their dashboards, grouped by exchange (exchange row, then its pairs). Pairs are written in the same font as on the other Coinwatch pages. Columns: exchange / pair, pair volume 24 h, market makers on that pair (logo chips; hover one for its volume on the pair). A pair reported for two tokens keeps the first token's numbers (no adding of two units). Filters: Exchange, Market maker, Token, kept per browser, "Clear filters". **Export to Excel**: the rows shown (after filters) as `coinvertible-trading-pairs-<date>.xlsx`, one row per pair x market maker (exchange, pair, tokens, pair volume, unit, every market maker of the pair, their number, the market maker of the row, its volume, its share), with a frozen header and filters. A pair label of a market maker's answer is matched to the venue's pair even when it carries more words ("Kraken EURCV/EUR" = "EURCV-EUR"). The file is written by the page itself (no library). Visibility: `pairsTab`.

**Exchange colours.** `exchangeColors` first; otherwise the main colour of the exchange's logo (read from the image once, cached), adjusted until it is readable on both the light and the dark background; a black / white / grey logo gets a palette colour; two exchanges with near colours are pulled apart.

**Coinwatch charts used** (`/companies/{company}/charts/{category}`, `dashboard_slug` for a non-default dashboard):

| Element | Category |
|---|---|
| Volume 24h, daily bars | `volume-by-exchange` 24h and 30d (summed over the venues) |
| Average spread | `volume-weighted-bid-ask-spread-ratio` 24h |
| Exchanges, their volume / depth | `volume-by-exchange` 24h, `depth-by-exchange` 24h (30d for the chart), `basis_points_from_mid=100` |
| Exchange spread | `bid-ask-spread-ratio-by-exchange` 24h |
| Pairs of an exchange | `volume-for-exchange-by-asset-pair`, `bid-ask-spread-ratio-for-exchange-by-asset-pair`, `depth-for-exchange-by-asset-pair` |
| Market makers per exchange | `market-maker-volume-for-exchange`, `market-maker-depth-for-exchange`, `market-maker-bid-ask-spread-ratio-for-exchange` |
| Market maker detail | `market-maker-volume-for-market-maker-and-exchange-by-asset-pair` 24h, `market-maker-bid-ask-spread-ratio-for-market-maker-and-exchange-by-asset-pair` 24h and 30d, `market-maker-depth-for-market-maker-and-exchange-by-asset-pair` 7d per level (`depthBands`) |
| Names -> slugs | `GET /exchanges`, `GET /market_makers` |

**Parsing.** Answers are time series (`datasets[{label, data[{timestamp, value}]}]`), normalised to `[ms, value]` points. Volume 24h = latest point (`"last"`) or the sum of intraday buckets (`"auto"`); spreads and depths = average of the last 24 h; spreads in `spreadUnit` (a Diagnostics warning appears when they look too large). "Remaining ..." datasets are what the listed market makers do not provide: never a market maker, they complete the venue totals. Names are matched as whole words, case and punctuation ignored ("Bitstamp" = "Bitstamp by Robinhood", "EURCV/EUR" = "EURCV-EUR").

**Requests.** Only what is on screen. Answers are cached 6 h (`cacheTtlSec`) and shown at once on the next visit; the refresh button re-fetches. A request refused for good (400, 404) is remembered for the same 6 h and not asked again. Measured on a mock with 3 dashboards and 6 exchanges: first view of a token (Exchanges tab) ~36 requests, one exchange unfolded +9, Market makers tab +8, one market maker detail +24, Trading pairs +49, reload 0. At 1.8/s the first view takes ~20 s; the figures appear as they arrive. The Health line counts a "not found" answer (a venue without market maker) as an answer, not a failure.

## 8. Morpho (EURCV)

**Chains.** One reader per chain of `morpho.chains` that is enabled and has the asset (Ethereum and Base: EURCV is on both; Base has no EURCV vault or market yet, so its rows appear once Morpho lists some). Each reader has its own discovery, caches and outputs; the page merges them. Keys are `chain:address` (vaults) and `chain:id` (markets). Every vault and market row starts with its chain logo; the Main Vault card shows the chain under the vault name.

**Chain filter.** With two chains or more, buttons next to the "Vaults" and "Markets" titles (All + one per chain) filter each section, kept per browser. The **Main Vault** is the whitelisted vault with the largest deposits of the chain selected (All = every chain), or `morpho.mainVault` when it is on that chain. **Total supplied / borrowed** sum the markets of the chain selected.

**Discovery** (Morpho API, cached 6 h per chain): vaults V1 and V2 whose asset is EURCV, markets whose loan asset is EURCV, names, curator and collateral logos. Never used for numbers. If the API is down, the cached list or the whitelist is used.

**Per tick** (per chain): phase A, one coalesced multicall (`market(id)`, vault state, positions, adapter `realAssets`, structure lengths); phase B, `IRM.borrowRateView(params, market)` per market. Structure (V1 withdraw queues, V2 adapters and their market ids, recursively through V1 vault adapters) is cached 15 min and reloaded as soon as a length read on-chain changes.

**Markets** (idle markets excluded): borrow APY = `exp(borrowRate x year) - 1`; utilization after interest accrual to the block time; bands `[0,90[` yellow, `[90,91]` green, `]91,98[` orange, `[98,100]` red. Totals: whitelisted markets, plus the others while "Show more" is open (the (i) tooltip says which).

**Vaults.**
- V1 (MetaMorpho): positions `MorphoBlue.position(id, vault)`; idle = the vault's own EURCV + its supply in the idle market; APY = sum(assets x supplyRate) / assets x (1 - fee).
- V2: adapters detected on-chain (`MorphoMarketV1AdapterV2`, `MorphoMarketV1Adapter`, `MorphoVaultV1Adapter`); idle = the vault's own EURCV + idle-market allocation. Net APY after performance and management fees; while a donation buffer exists the vault grows at `maxRate`.
- **Incentives** (`incentives: true`): buffer = `realAssets - totalAssets`; burn/s = `totalAssets x maxRate - organic yield`; runway = buffer / burn, shown as `amount - runway` with burn/day and depletion date. An observed burn from buffer samples is compared with it (warning beyond 20 %).
- **Net APY column**, fees in grey underneath when the vault has any (read on-chain). Hover, all before fees so that native + incentives = gross: gross APY when the vault has fees; native always (one line "Native = gross APY" when equal); incentives = gross - native whenever native < gross; cap (maxRate) only for `incentives: true` vaults with a cap <= 15 %, marked "reached" when the vault grows at the cap.
- **Main Vault card** (1.5x): deposits, Net APY, idle, incentives, and the daily deposits history (Morpho API `historicalState.totalAssets`, interval DAY, cached 6 h, per `chain:address`). **Every other vault row unfolds** into the same card (one at a time, Close or Esc; the page scrolls so the card is visible).
- **"Show more"**: opening it reads the other vaults / markets at the next block; until they arrive, the footer says "Fetching N more vaults..." with a small spinner and a moving line (a click still closes it).

## 9. Uniswap

**Every block, one multicall** for the pools (`balanceOf` x2, `slot0`, `liquidity`, TickLens words of initialized ticks) and the Chainlink feeds.

- **Price** from `sqrtPriceX96`. **Peg deviation** = price x USD value of the other token / peg target - 1 (EURCV/EURC: price - 1; EURCV/USDC: price x USDC/USD / EUR/USD - 1; USDCV/USDC: price x USDC/USD - 1).
- **TVL** = pool balances x `usdValue` (Chainlink, not CoinGecko). **Volume 24 h**: GeckoTerminal (`/networks/eth/pools/multi/{pools}`, USD, every 60 s; its free tier is ~30 calls/min per IP).
- **Depth** (amount to move the price by 10 / 50 / 100 bps) and **sale impact** (exact-input sale of 100k / 500k / 1M, fee included; "Exceeds the pool (max ~X)" beyond) are computed locally by walking the initialized ticks, identical to Uniswap's QuoterV2 / v2 Router / V4Quoter at the same block (0.000 ppm). Quoters are not called (one call per size, and they fail when a sale drains the pool).
- **Tick map check**: ticks must sum to zero and give `liquidity()` at the current tick; otherwise more words are read and values are flagged approximate.
- **Liquidity chart** (pool page): bars per price bucket (CoinVertible in SG red, other token grey), current price and peg lines (2 px dashed over a halo in the card colour); wheel to zoom around the pointer, drag to pan, double-click or reset button; hover gives the range and quantities.
- **LP positions** (every 60 s): the pools' whole `Mint` / `Burn` history in one `eth_getLogs` at the first visit (needs an endpoint serving ~3M-block ranges: NOWNodes), kept in the browser, then new blocks only. Direct positions are netted per (owner, range); position-manager liquidity is resolved to NFT ids from the minting receipts, then `positions(id)` / `ownerOf(id)`. Without such an endpoint: "History unavailable", retried every 5 min.
- **Versions**: v2 (one full-range position of liquidity sqrt(r0 x r1); LP history from the pair's LP token transfers), v3, v4 (StateView `getSlot0`, `getLiquidity`, `getTickBitmap`, `getTickLiquidity`; balances computed from the liquidity; LP fee + protocol fee per direction; dynamic-fee and hooked pools flagged approximate; LP history from `ModifyLiquidity`). One code path for all.
- **Navigation**: `#/defi/uniswap/<slug>` is a sub-page; switching pool only re-renders from data already loaded.

## 10. Aggregators (DeFi/Uniswap)

**Question answered:** how much EURCV goes through DEX aggregators (Bebop, 0x, UniswapX, CoW Protocol, Velora, 1inch, KyberSwap), which ones, how they route to each other, and how much ends in our Uniswap pools. On-chain only, no API.

**Reading.** Every EURCV `Transfer` on Ethereum (~900 a day, ~330 transactions), then the receipt of each transaction (`eth_getTransactionReceipt` in JSON-RPC batches of up to 40, `RpcPool.jsonRpcBatch()`). Only trades are kept in the browser (`aggregators:v1:ethereum`, format `v: 2`). History `historyDays` (7), newest day first (~60 s, ~2,300 receipts), then new blocks every minute (one `eth_getLogs` + about one batch). A background worker does it, with its own log contexts: the per-block pool refresh never waits. A refused log range is split down to ~900 blocks; a failed day is retried after 5 s, then every minute. Only the leader tab reads. 0x Settlers come from the 0x Deployer (`ownerOf` / `prev`, features 2-5) every 6 h, accumulated; counter-token symbols via `symbol()`.

**Two venues, never added.** EURCV is bought and sold in two places: our Uniswap pools and RFQ market makers. Each trade's EURCV is split into legs, one per venue:
- **Our pools** (whitelisted pools, v4 by pool id): already in the pools' volume (GeckoTerminal KPI): shown apart, in grey, never added. A trade through two pools counts in both, like the pools' own volume.
- **RFQ**: a counterparty that exchanged EURCV against another token outside any pool (market makers behind Bebop / 0x, solvers' inventory, 1inch limit orders). Not a venue: the trader, aggregator contracts, wallet infrastructure, plain destinations that give nothing back (Morpho Blue receiving a vault deposit).
- Other pools (non-whitelisted Uniswap, Curve, Balancer): shown only if any.

**Which aggregator.** An aggregator takes part only if it **handled the EURCV** of the transaction: tx sent to one of its contracts; one of its contracts sends / receives EURCV; one of its events names EURCV (CoW `Trade`, Kyber `Swapped`) or is the swapper's (UniswapX `Fill`); or one of its events comes right after an EURCV transfer with no other aggregator log in between (RFQ fills). A CoW batch where Bebop filled another pair is therefore not Bebop's. **Entry** = the aggregator the tx was sent to, else the involved one of the lowest layer; **sources** = the others; "Other contracts" = sent by an untracked contract (never for intents).

**Trader and side.** Taker = UniswapX swapper, ERC-4337 account, tx sender or the wallet it called; CoW: the EURCV legs of its `Trade` events. Side: **Buy**, **Sell**, **Buy + sell** (CoW batch with both), **Pivot** (the trader swapped two other tokens and EURCV was only an intermediate hop, e.g. USDC -> EURCV -> EURC; the pair actually swapped is shown, "EURCV as pivot"), or none (trader not identified, e.g. gasless RFQ order).

**One owner per EURCV.** Each leg has one **executor**: RFQ leg -> the aggregator whose event follows the maker's transfer, else the RFQ aggregator of the tx, else the contract trading with the maker (0x Settler); pool leg -> the aggregator whose contract trades with the pool, else the deepest router of the tx; none -> "Other contracts". The leg counts there only. On every update the cards are checked to sum to the total per venue family (to 1 EURCV); otherwise an orange dot next to the title and a Diagnostics warning.

**Display.**
- Period switch 24h / 7d (and the whole history when `historyDays` is another length); "history x / 7 days" while loading.
- Cards: **All aggregators** (RFQ | Our pools, split "Executed by"), then one card per aggregator with what it **executed**: RFQ | Our pools, split bar, **Origin** (Direct / Via X / Other contracts), grey lines "-> X: 488K RFQ" for what it passed on (counted in X), foot "EURCV as pivot" % and the top 2 counter tokens.
- **Daily volume**: RFQ or Our pools (never stacked together), coloured by **Executed by** (default) or **Brought by**; days not loaded in grey.
- **Latest trades** (50): date, route (entry -> sources), side, amount, pair, **Executed on** (each leg: venue, amount, executor), tx; filter menus Aggregator and Executed on (RFQ / Our pools / Pivot trades).
- Tooltips of one or two short lines.

**Limits.** Contracts are configured (a new router or deployment must be added to `aggregators.list`); a 0x Settler retired before the first visit is unknown; gasless Bebop orders have no visible taker.

## 11. Request rates (one visible tab)

Measured in a browser on the real endpoints (December 2026), after the first read:

| Page | Calls / hour | Detail |
|---|---|---|
| Monitoring | ~2,900 | Ethereum ~980 (`eth_blockNumber`, supply multicall, mint / burn `eth_getLogs`), Base ~860 (same), Solana ~680 (supply 360, mint / burn signatures 320, plus one `getTransaction` per new transaction), Stellar 180, XRPL 180; DefiLlama: supply history 2 GET / 6 h, EUR market ~27 GET / 3 h (~1 MB compressed, 3 at a time, ~10 s); Forge total 1 GET / h. First read: ~75 `getTransaction` (Solana), ~40 `eth_getLogs` (Base, 24 h = 432,000 blocks) |
| Morpho | ~1,080 | Ethereum ~790 (`eth_blockNumber` + 2 multicalls per new block); Base ~290 (`eth_blockNumber` only while Base has no EURCV vault or market); Morpho API: discovery every 6 h per chain, deposits history per vault shown every 6 h |
| Uniswap | ~880 + aggregators | one multicall per block (pools, ticks, oracles; NFT positions once a minute), `eth_getLogs` every minute, GeckoTerminal every minute; first visit: 1 large `eth_getLogs` + a few receipts. Aggregators: ~160 / h (first visit with 7 days: ~60 s, ~2,300 receipts in ~70 batches) |
| Coinwatch | no RPC | Coinwatch API only for what is shown, cached 6 h (section 7) |

Hidden tabs and extra tabs on the same page cost nothing. Diagnostics and `window.cvStats` give live counts per endpoint, module and method.

## 12. Result envelope

```json
{ "module": "monitoring.supply", "schema": 1, "updatedAt": 1792061998844, "status": "ok|partial|error|pending",
  "sources": { "ethereum": { "block": 26197473, "blockTime": 1792061987, "endpoint": "nownodes, pocket", "status": "ok", "okAt": 1792061998844 } },
  "warnings": [], "data": { } }
```

A source is `stale` when older than `staleAfterIntervals x interval` (or its own `staleAfterSec`); the last good value is kept and flagged. Amounts are decimal strings computed from integers (BigInt). Data of the main modules:
- `monitoring.mintburn`: `{ chains, events[], loading{<chain>: true while its first read runs}, show, lookbackHours }`; each event `{ key, timestamp, chain, token, type: "mint"|"burn", counterparty{address, label}, via, attribution, amount, txHash, explorerUrl }`, newest first, all chains together.
- `morpho`: `{ asset, chains, main{all, <chain>}, overviewBy, overviewAllBy, countsBy, vaults[], markets[] }` (each vault / market with `chain` and `key`).
- `monitoring.eurMarket`: `{ snap: { tokens[{ id, symbol, name, circ, unrel, exclude, since, first, c30, u30, lastDate }], worldOtherUsd, rate, refId, dead[], failed[] }, fetchedAt, cfg, refSym }` (amounts in EUR, `rate` = EUR/USD). The page combines it with the on-chain total: `eurMarketModel(snap, { symbol, total, partial }, { show })` returns the rows (rank, share, gap, ratio, 30-day change), the rows shown, the EUR market, the share, the rank, the world share.

## 13. Extending

- **New EVM chain**: add it to `chains` and `frequency.chains`, its deployments to `tokens`; for Morpho, an entry in `morpho.chains` and the vaults / markets with `chain`. Supply and Morpho follow without code change. Mints / burns: add the chain to the list in `MintBurnModule` (section 18; the EVM reader is generic). Uniswap and aggregators stay on Ethereum.
- **New chain type**: an adapter class next to the others (sections 12-15), registered in `ADAPTERS` (section 25), handled in `monitoring.supply` (section 17).
- **New module**: a class extending `Module` (section 16) with `{ id, page, chains, schedules }` and `run(chain, ctx, dueIds)`, its intervals in `frequency.modules`, registered in `createApp()`. `ctx.call()` / `ctx.logs()` are batched with the other modules of the tick.
- **Uniswap pools on another chain** (e.g. Base): the Uniswap module (section 22) reads Ethereum only. It needs a `chain` per pool, the Uniswap contracts of that chain (`npm`, `tickLens`, `v4` per chain), Chainlink feeds of that chain in `uniswap.oracles`, and the GeckoTerminal network per chain (`eth` today, `base` for Base), on the model of `morpho.chains`.
- **Coinwatch dashboard**: add its slug to `coinwatch.tokens.<token>.dashboards`; its amounts are converted to the token by the rule of section 7 (Units), or as set in `coinwatch.amountsIn`.
- **New block on a page**: pages are lists of widgets passed to `gridPage(page, head, widgets, foot)`. A widget is `{ id, label, w (default width on 12 columns), minPx (narrowest width), minH (lowest fixed height), title / sub / tools (section header) or head, body (HTML) }`. A new id appears at the bottom of a customized layout; the page also needs its Health (`this._health = this.healthOf([...module ids])`).
- **New CoinVertible token**: `tokens` (deployments, `defillamaId`) and `logos.tokens`; its supply card / band, open / close state and Health follow. Its own market comparison would need a second card (the comparison is written for one token: `monitoring.compare.token`).

## 14. Known limits

- The Uniswap LP history needs an endpoint serving ~3M-block log ranges (NOWNodes); without it the LP table shows "History unavailable".
- Canton is derived from a daily figure (orange dot); the difference can lag the chains by up to a day.
- Mints / burns: 24 h window only. A Solana endpoint that keeps less than 24 h of signatures gives a shorter list (PublicNode keeps ~32 h). On Ethereum, a burn whose `RedemptionStarted` is more than 7 days old is shown under the registrar.
- Coinwatch: depth levels below 50 bps may be refused by the API (left out, with a note); per-venue market maker charts answer 404 for venues without market makers (a DEX) until the markets list says so with `[]` (the 404 is then remembered 6 h anyway). BTC / ETH dashboards are converted to the token with a 30-day average price (a few tenths of a percent from the price of the day).
- Aggregators: contracts are configured, not discovered.
- EUR market: DefiLlama's own data (daily unreleased, hourly circulating); a token DefiLlama does not list (e.g. EURqi before its listing) is not in the market. DefiLlama's icons (`icons.llamao.fi`) were not tested behind the corporate proxy: a blocked icon falls back to the initials.
- Layouts are kept per browser (not shared between users or computers).

## 15. Reference addresses

| What | Address |
|---|---|
| EURCV (proxy, Ethereum) | `0x5F7827FDeb7c20b443265Fc2F40845B715385Ff2` |
| EURCV (Base) | `0xDaC0E67EC0E36e74b4FCe81116e8ADa28Bf9387C` |
| EURCV / USDCV mints (Solana, Token-2022) | `DghpMkatCiUsofbTmid3M3kAbDTPqDwKiYHnudXeGG52` / `8smindLdDuySY6i2bStQX9o8DVhALCXCMbNxD98unx35` |
| USDCV (proxy) | `0x5422374B27757da72d5265cC745ea906E0446634` |
| SmartCoin implementation (both) | `0xf4ccc80c4b831a0d8d1414f2aca82a3d760ff05b` |
| Registrar (both tokens) | `0x7de0bbdfcd4a6a956f149befcca30d6b5bc5da69` |
| Multicall3 (also Base) | `0xcA11bde05977b3631167028862bE2a173976CA11` |
| Morpho Blue (also Base) | `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb` |
| AdaptiveCurveIrm | `0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC` |
| Uniswap NonfungiblePositionManager / TickLens | `0xC36442b4a4522E871399CD717aBDD847Ab11FE88` / `0xbfd8137f7d1516D3ea5cA83523914859ec47F573` |
| Uniswap v4 PoolManager | `0x000000000004444c5dc75cB358380D2e3dE08A90` |
| Chainlink EUR/USD SVR / classic | `0xB34864138863eD5fB6fC8324e92d10fDa58b9902` / `0xb49f677943BC038e9857d61E7d053CaA2C1734C1` |
| Chainlink USDC/USD | `0x37be050e75C7F0a80F0E8abBFC2c4Ff826728cAa` |
| Bebop PMM settlement / JAM / JAM v2 | `0xbbbbbBB520d69a9775E85b458C58c648259FAD5F` / `0xbEbEbEb035351f58602E0C1C8B59ECBfF5d5f47b` / `0xbeb0b0623f66bE8cE162EbDfA2ec543A522F4ea6` |
| 0x AllowanceHolder / Deployer (Settler registry) | `0x0000000000001fF3684f28c67538d4D072C22734` / `0x00000000000004533Fe15556B1E086BB1A72cEae` |
| UniswapX reactors | `0x00000011F84B9aa48e5f8aA8B9897600006289Be` / `0x6000da47483062A0D734Ba3dc7576Ce6A0B645C4` |
| CoW GPv2Settlement / FlashLoanRouter | `0x9008D19f58AAbD9eD0D60971565AA8510560ab41` / `0x9da8B48441583a2b93e2eF8213aaD0EC0b392C69` |
| Velora Augustus v6.2 / Delta v2 | `0x6A000F20005980200259B80c5102003040001068` / `0x0000000000bbF5c5Fd284e657F01Bd000933C96D` |
| 1inch router v6 / KyberSwap MetaAggregationRouterV2 | `0x111111125421cA6dc452d289314280a0f8842a65` / `0x6131B5fae19EA4f9D964eAc0408E4408b66337b5` |

## 16. Version history

| Version | Date | Changes |
|---|---|---|
| v14 | 2026-12-17 | Menu: page shown = full colour, thin red line under its name (under the icon when folded), others muted, no background. Refresh button shows when data is being fetched (turning icon, breathing dot, reasons in the tooltip). Widget grid: rows that no longer fit become even lines (no staircase), same height per line, saved layouts kept; widgets placed with left / top. Coinwatch: amounts in the token on every dashboard (BTC / ETH dashboards read in USD and divided by the token's price; `amountsIn`); Market makers: master-detail (list + detail side by side from ~960 px of widget, under the row below), animated open / change / close, three row figures in the header, charts side by side or stacked by width, a fixed colour per pair, "Other" beyond 8 pairs, tooltips inside the screen and on touch; Trading pairs in the pages' font. |
| v13 | 2026-12-16 | Monitoring: card "EURCV vs EUR stablecoins" (every DefiLlama EUR stablecoin, EURCV on-chain everywhere, unreleased rule with confirmation and glitch handling, dead tokens out, world share, 30-day change, logos from config / DefiLlama / initials), open / close per token (card or compact band), last curve point = live total. Health of the page's sources moved from the top of the pages to the sidebar (dots only when folded). Customizable widget grid on every page (move, resize, hide, reset; kept per browser and screen size). Filter menus no longer blink (page frozen while a menu is open). Coinwatch: amounts in base asset everywhere (no conversion), Volume 24h = sum of the venues, exchange pairs on click, market maker detail with two charts (liquidity by pair; by distance from mid with a pair selector), 4 h bars over 7 days, right-hand scale, table tooltips with a cumulative Total, band colours fixed per level; Excel export lists every market maker of a pair. `mintBurn` of config.js now read. |
| v12 | 2026-12-15 | Base enabled (EURCV deployed; supply, mints / burns, Morpho). Mints / burns on Ethereum, Base and Solana: 30 most recent over 24 h, chain filter, measured block time, de-duplication with overlap, Solana Token-2022 parser. Explicit rate-limit messages classified before range errors. Coinwatch: Exchanges tab first with the pairs of each exchange; BTC / ETH dashboards merged with unit check; volume bars per UTC day from the rolling 24 h; (i) tooltips on the KPIs and columns; market maker detail with its own volume per pair and depth by distance from mid (stacked bands, 3 days); Trading pairs built from Coinwatch with Excel export; exchange line colours from their logos, readable in both themes; refused requests remembered. Morpho: mGLOeuro 91.5 % market whitelisted instead of the 77 % one. Solana PublicNode endpoint; Solana Tracker disabled (now needs a key). Bit2Me logo. |
| v11 | 2026-11-05 | DeFi/Uniswap Aggregators section; Morpho read on every configured chain, chain logos and chain filters, Main Vault and totals per chain; Base configured (disabled); white light sidebar with one brand logo per theme; block numbers in the source pills' tooltip; Coinwatch Trading pairs from the markets list, filter menus, API key link; Canton total from CoinGecko. |
| v10 | 2026-10-30 | Light and dark themes with one structure; Current / Peg lines with a halo; Coinwatch market makers grouped, Trading pairs tab, venue logos; USDCV Canton supply (temporary). |
| v9 | 2026-10-26 | Coinwatch KPIs (volume bars, depth share, average spread, active market makers), logos matched by name, markets list in config.js. |
| v8 | 2026-10-26 | Coinwatch page (API key per user, 6 h browser cache, requests only for what is shown); categorical palette. |
| v7 | 2026-10-23 | Graphite / Paper themes, compact supply curves, unfoldable Morpho vault rows, APY hover rules. |
| < v7 | 2026-10 | Supply history (DefiLlama), Morpho Net APY and fees, Main Vault card, Uniswap v2 / v3 / v4 with pool pages, RPC tester. |
