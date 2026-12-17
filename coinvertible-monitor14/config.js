/*
 * CoinVertible Dashboard - configuration.
 * With known_addresses.json, this is the only file you normally edit.
 * Loaded as a classic script before app.js; it defines globalThis.CV_CONFIG.
 * Everything here is readable by anyone who can open the site: public endpoints only.
 */
globalThis.CV_CONFIG = {
  /** Timeout of one request before failing over to the next endpoint (ms). */
  requestTimeoutMs: 8000,

  /* ------------------------------------------------------------------------------------------
   * CHAINS AND ENDPOINTS
   * Endpoint fields:
   *   id                short name shown in diagnostics
   *   url               endpoint URL
   *   maxRps            max requests per second sent to this endpoint (token bucket)
   *   weight            share of the load relative to the other endpoints of the chain
   *   capabilities      EVM only: "calls" (eth_call) and/or "logs" (eth_getLogs)
   *   maxMulticallSize  EVM only: max sub-calls in one Multicall3 eth_call
   *   maxLogRange       EVM only: max blocks per eth_getLogs
   *   logDepth          EVM only: how far back (blocks from head) the endpoint serves logs. Omit = unlimited.
   *   maxBatch          EVM only: max requests in one JSON-RPC batch (receipts of the Aggregators section).
   *                     0 = no batch. Omit = 20. Learned downwards when the endpoint refuses a batch.
   * Endpoint list = the RPCs that pass the corporate proxy (tested 2026-10-15), without API keys.
   * Capabilities and limits measured the same day. The pool also learns tighter limits at runtime.
   * Users can override the endpoints of a chain with the settings button (stored in their browser only).
   * Not used, on purpose:
   *   Ethereum: Alchemy demo key, RPCFast (API keys) - Fullsend (no CORS) - Tatum (eth_call paid only,
   *             logs limited to 100 blocks) - Flashbots Protect (no eth_call, returns empty logs instead of
   *             an error on old blocks) - MeowRPC (no eth_call, no eth_getLogs) - PublicNode, dRPC (blocked
   *             by the proxy).
   *   Solana:   Uniblock (no CORS) - api.mainnet(-beta).solana.com (blocked by the proxy; also refuses web pages).
   * ------------------------------------------------------------------------------------------ */
  chains: {
    ethereum: {
      type: "evm",
      label: "Ethereum",
      chainId: 1,
      enabled: true,
      explorer: { tx: "https://etherscan.io/tx/", address: "https://etherscan.io/address/" },
      multicall3: "0xcA11bde05977b3631167028862bE2a173976CA11",
      nativeSymbol: "ETH",
      confirmations: 0, // eth_call reads at head - confirmations
      logConfirmations: 2, // eth_getLogs stops at head - 2 (protects against 1-2 block reorgs)
      logOverlap: 10, // mints / burns: each read starts 10 blocks before the last block read (a lagging node can miss logs silently)
      endpoints: [
        // eth_call + eth_getLogs with full history.
        // NOWNodes serves very large ranges (2.8M blocks in one call, 1.6 s, tested 2026-10-19): it is the
        // only endpoint used for the Uniswap LP history. If it is down, the LP positions show "history unavailable".
        // 2026-11-04 (tests from outside the proxy): NOWNodes timed out on every eth_getLogs (even 1,000 blocks);
        // Pocket answered 10,000-block ranges but some of its nodes cap at 1,000; BlockMachine now serves logs of
        // the last 10,000 blocks only without a key. To re-test with rpc-tester.html on the dashboard PC.
        { id: "nownodes", url: "https://public-eth.nownodes.io", maxRps: 2, weight: 2,
          capabilities: ["calls", "logs"], maxMulticallSize: 150, maxLogRange: 3000000, maxBatch: 100 },
        { id: "pocket", url: "https://eth.api.pocket.network", maxRps: 2, weight: 2,
          capabilities: ["calls", "logs"], maxMulticallSize: 150, maxLogRange: 10000, maxBatch: 40 },
        { id: "swiftnodes", url: "https://rpc.swiftnodes.io/rpc/eth", maxRps: 2, weight: 2,
          capabilities: ["calls", "logs"], maxMulticallSize: 150, maxLogRange: 100, maxBatch: 0 },
        { id: "blockmachine", url: "https://rpc-eth.blockmachine.io", maxRps: 2, weight: 1,
          capabilities: ["calls", "logs"], maxMulticallSize: 150, maxLogRange: 9999, logDepth: 9500, maxBatch: 50 },
        // eth_call + eth_getLogs limited to 50 blocks (enough for the per-block refresh, not for history)
        { id: "nodies", url: "https://ethereum-public.nodies.app", maxRps: 1, weight: 1,
          capabilities: ["calls", "logs"], maxMulticallSize: 150, maxLogRange: 50, maxBatch: 10 },
        { id: "nodies-pokt", url: "https://eth-pokt.nodies.app", maxRps: 1, weight: 1,
          capabilities: ["calls", "logs"], maxMulticallSize: 150, maxLogRange: 50, maxBatch: 10 },
        // eth_call only (eth_getLogs not available or unreliable without an account)
        { id: "bloxroute", url: "https://eth.rpc.blxrbdn.com/", maxRps: 1, weight: 1, capabilities: ["calls"], maxMulticallSize: 150, maxBatch: 100 },
        { id: "bloxroute-sg", url: "https://singapore.rpc.blxrbdn.com/", maxRps: 1, weight: 1, capabilities: ["calls"], maxMulticallSize: 150, maxBatch: 100 },
        { id: "bloxroute-uk", url: "https://uk.rpc.blxrbdn.com/", maxRps: 1, weight: 1, capabilities: ["calls"], maxMulticallSize: 150, maxBatch: 100 },
        { id: "bloxroute-va", url: "https://virginia.rpc.blxrbdn.com/", maxRps: 1, weight: 1, capabilities: ["calls"], maxMulticallSize: 150, maxBatch: 100 },
        // stakely: small free quota, sometimes answers "not available for unregistered accounts"; the pool backs off.
        { id: "stakely", url: "https://ethereum-json-rpc.stakely.io", maxRps: 1, weight: 1, capabilities: ["calls"], maxMulticallSize: 150, maxBatch: 10 },
        { id: "blockpi", url: "https://ethereum.public.blockpi.network/v1/rpc/public", maxRps: 1, weight: 1, capabilities: ["calls"], maxMulticallSize: 150, maxBatch: 10 },
      ],
    },

    solana: {
      type: "solana",
      label: "Solana",
      enabled: true,
      explorer: { tx: "https://solscan.io/tx/", address: "https://solscan.io/account/" },
      // Mints / burns need getSignaturesForAddress + getTransaction; supply needs getMultipleAccounts.
      // PublicNode keeps ~32 h of signatures per address (enough for the 24 h of mints / burns).
      endpoints: [
        { id: "solanaPublicNode", url: "https://solana.publicnode.com", maxRps: 2, weight: 1 },
        { id: "solanavibestation", url: "https://public.rpc.solanavibestation.com", maxRps: 1, weight: 1 },
        // Solana Tracker answered "The free public RPC now requires an API key" (code -32401) on 2026-12-15:
        // { id: "solanatracker", url: "https://rpc.solanatracker.io/public", maxRps: 1, weight: 1 },
      ],
    },

    stellar: {
      type: "stellar",
      label: "Stellar",
      enabled: true,
      explorer: { tx: "https://stellar.expert/explorer/public/tx/", address: "https://stellar.expert/explorer/public/account/" },
      endpoints: [
        { id: "sdf-horizon", url: "https://horizon.stellar.org", maxRps: 2, weight: 1 },
      ],
    },

    xrpl: {
      type: "xrpl",
      label: "XRP Ledger",
      enabled: true,
      explorer: { tx: "https://livenet.xrpl.org/transactions/", address: "https://livenet.xrpl.org/accounts/" },
      // s1/s2.ripple.com answer but send no CORS header, so a browser cannot read them.
      endpoints: [
        { id: "xrplcluster", url: "https://xrplcluster.com", maxRps: 2, weight: 1 },
        { id: "xrpl.link", url: "https://xrpl.link", maxRps: 2, weight: 1 },
      ],
    },

    // Base: live for EURCV. A token is read on Base as soon as its address is in tokens.<sym>.deployments.base
    // (USDCV: still a placeholder). Supply, mints / burns (Monitoring) and Morpho follow by themselves.
    // Blocks every 0.2 s (measured 2026-12-15): 24 h = 432,000 blocks.
    base: {
      type: "evm",
      label: "Base",
      chainId: 8453,
      enabled: true,
      explorer: { tx: "https://basescan.org/tx/", address: "https://basescan.org/address/" },
      multicall3: "0xcA11bde05977b3631167028862bE2a173976CA11",
      nativeSymbol: "ETH",
      confirmations: 0,
      logConfirmations: 5, // 1 s
      logOverlap: 150, // 30 s re-read on every mints / burns update
      endpoints: [
        { id: "base", url: "https://base-rpc.publicnode.com", maxRps: 2, weight: 2, capabilities: ["calls", "logs"], maxMulticallSize: 300, maxLogRange: 50000 },
        { id: "pocket", url: "https://base.api.pocket.network", maxRps: 2, weight: 2, capabilities: ["calls", "logs"], maxMulticallSize: 50, maxLogRange: 10000 },
      ],
    },
    // canton: no public RPC (temporary supply method: tokens.USDCV.cantonFromForgeApi).
  },

  /** Non-chain HTTP APIs, rate-limited through the same pool mechanism. */
  apis: {
    morpho: { id: "morpho-api", url: "https://api.morpho.org/graphql", maxRps: 1 },
    geckoterminal: { id: "geckoterminal", url: "https://api.geckoterminal.com/api/v2", maxRps: 0.5 },
    // supply history + the EUR stablecoin market (Monitoring): ~27 GET every 3 h, 3 at a time
    defillama: { id: "defillama", url: "https://stablecoins.llama.fi", maxRps: 2 },
  },

  /* ------------------------------------------------------------------------------------------
   * REFRESH FREQUENCIES (seconds)
   * - chains:  one tick per chain at this interval
   * - apis:    interval of HTTP APIs that are not chains
   * - modules: per module and per chain/api. null = same interval as the chain/api.
   *            Rounded UP to a multiple of the chain interval, so that every module due on the
   *            same tick shares one block and one Multicall batch.
   * Live request counts are in the Diagnostics panel (and window.cvStats).
   * ------------------------------------------------------------------------------------------ */
  frequency: {
    chains: {
      ethereum: 12, // ~1 block
      base: 12, // 0.2 s blocks: one read every ~60 blocks
      solana: 10,
      stellar: 20,
      xrpl: 20,
    },
    apis: {
      geckoterminal: 60, // free tier ~30 calls/min per IP, shared by everyone behind the same corporate IP
      defillama: 3600, // only checks the cache age; data re-fetched per cacheTtl["defillama.supply"] / ["defillama.market"]
      forge: 3600, // Forge API (temporary Canton supply), updated once a day at the source
    },
    modules: {
      "monitoring.supply": { ethereum: null, base: null, solana: null, stellar: null, xrpl: null },
      "monitoring.mintburn": { ethereum: null, base: null, solana: 20 }, // Solana: one getSignaturesForAddress per token every 20 s
      "morpho.vaults": { ethereum: null, base: null }, // whitelisted vaults
      "morpho.vaults.others": { ethereum: null, base: null }, // "Show more" vaults, only while expanded
      "morpho.markets": { ethereum: null, base: null }, // whitelisted markets
      "morpho.markets.others": { ethereum: null, base: null }, // "Show more" markets, only while expanded
      "uniswap.pools": { ethereum: null }, // balances, price, ticks, oracles: one multicall per block
      "uniswap.positions": { ethereum: 60 }, // LP positions: new Mint/Burn logs + NFT positions
      "uniswap.volume": { geckoterminal: null },
      "uniswap.aggregators": { ethereum: 60 }, // Aggregators section: new blocks (transfers + receipts) every minute
      "monitoring.supplyHistory": { defillama: null },
      "monitoring.eurMarket": { defillama: null }, // EUR stablecoin market (card "EURCV vs EUR stablecoins")
    },
    /** Not data refresh: how long structural data is trusted before being re-read. */
    cacheTtl: {
      "morpho.discovery": 21600, // Morpho API lists (6 h)
      "morpho.structure": 900, // withdraw queues, adapters, adapter market ids
      "token.roles": 86400, // SmartCoin registrar / operations / technical
      "defillama.supply": 21600, // daily supply history from DefiLlama (data changes once a day)
      "defillama.market": 10800, // EUR stablecoin market: list + one detail per EUR stablecoin (~1 MB compressed), every 3 h
      "morpho.history": 21600, // daily deposits history of the Main Vault (Morpho API)
      "aggregators.registry": 21600, // 0x Settler addresses read from the 0x registry (6 h)
    },
    behaviour: {
      pauseWhenHidden: true, // no calls while the tab is in the background
      skipIfSameBlock: true, // EVM: if head has not moved since a module's last run, skip that module
      shareAcrossTabs: true, // one leader tab per page polls, the others listen
      staleAfterIntervals: 3, // a value older than 3 x its interval is shown as stale
    },
    /** Optional savings, off by default. */
    options: {
      // Ethereum supply only changes on mint/burn: re-read totalSupply() only when the mint/burn
      // module sees one (and every 300 s as a safety). Only effective on the Monitoring page.
      supplyOnlyOnMintBurn: false,
    },
  },

  /* ------------------------------------------------------------------------------------------
   * TOKENS - CoinVertible deployments per chain. Decimals are checked against the chain.
   * ------------------------------------------------------------------------------------------ */
  tokens: {
    EURCV: {
      name: "EUR CoinVertible",
      currency: "EUR",
      defillamaId: 254, // stablecoins.llama.fi/stablecoin/254 - supply history chart
      deployments: {
        ethereum: { address: "0x5F7827FDeb7c20b443265Fc2F40845B715385Ff2", decimals: 18 },
        solana: { mint: "DghpMkatCiUsofbTmid3M3kAbDTPqDwKiYHnudXeGG52", decimals: 2, program: "token-2022" },
        stellar: { code: "EURCV", issuer: "GCEYGIVOLAVBF2TG2RUSGTUJCIN75KEX3NGLMY4VPL4GFE5L355AXW3G", decimals: 7 },
        xrpl: { currency: "4555524356000000000000000000000000000000", issuer: "rUNaS5sqRuxZz6V7rBGhoSaZiVYA3ut4UL" },
        base: { address: "0xDaC0E67EC0E36e74b4FCe81116e8ADa28Bf9387C", decimals: 18 }, // symbol() EURCV, decimals() 18 (checked 2026-12-15)
      },
    },
    USDCV: {
      name: "USD CoinVertible",
      currency: "USD",
      defillamaId: 307, // stablecoins.llama.fi/stablecoin/307
      // TEMPORARY - Canton supply = total supply published by SG-Forge - every chain read on-chain (Ethereum,
      // Solana...). Source shown as "Forge API": CoinGecko's figure, taken from the Forge API (the Forge API
      // itself answers no CORS header, so a browser cannot read it). Updated once a day at the source
      // (orange dot on the Canton row). url "" = Canton not shown.
      //   field: path of the total in the JSON answer; "" = found automatically
      //   decimals: 0 if the value is in tokens, else the decimals to divide by (raw integer)
      cantonFromForgeApi: { url: "https://api.coingecko.com/api/v3/coins/usd-coinvertible", field: "market_data.circulating_supply", decimals: 0 },
      deployments: {
        ethereum: { address: "0x5422374B27757da72d5265cC745ea906E0446634", decimals: 18 },
        solana: { mint: "8smindLdDuySY6i2bStQX9o8DVhALCXCMbNxD98unx35", decimals: 2, program: "token-2022" },
        base: { address: "", decimals: 18 }, // not deployed yet: put the address here and USDCV is read on Base
      },
    },
  },

  /* ------------------------------------------------------------------------------------------
   * MONITORING PAGE: "EURCV vs EUR stablecoins" (next to the EURCV card)
   * - Every EUR stablecoin DefiLlama tracks is in the market, without listing them here: a new one
   *   (pegType "peggedEUR") appears by itself, in the table if it is large enough. Discontinued ones
   *   (DefiLlama "deadFrom") are left out of everything.
   * - EURCV is always the on-chain total of its card (DefiLlama's EURCV value is never used, except its
   *   point 30 days ago for the "30 days" column).
   * - Total supply = circulating + unreleased, unless the unreleased would more than multiply the supply
   *   by doubleFactor (a stock created in advance: EURQ, REUR...): then circulating only. It is counted
   *   again once the token stays under the limit for confirmDays daily points in a row.
   * - Each token's card can be opened (detailed) or closed (compact band) with its button; the choice
   *   is kept per browser. By default the compared token is open, the others closed.
   * ------------------------------------------------------------------------------------------ */
  monitoring: {
    compare: {
      token: "EURCV", // our token compared with its market (null: no comparison card)
      show: 5, // rows of the table, EURCV included (EURCV out of them: shown last with its real rank)
      doubleFactor: 2, // the doubling rule
      confirmDays: 3, // daily points under the limit before the unreleased is counted again
      holdDays: 3, // a missing / zero unreleased keeps the last known value this many days (data glitch)
      remoteLogos: true, // stablecoins without a file in logos.stablecoins: DefiLlama's icon, else initials
      // issuer shown under the ticker, by DefiLlama id (otherwise DefiLlama's name when it differs from the ticker)
      issuers: { 50: "Circle", 254: "SG-Forge" },
    },
  },

  /* ------------------------------------------------------------------------------------------
   * MINTS AND BURNS (Monitoring page, "Recent mints & burns")
   * - Read on Ethereum, Base and Solana, for every token deployed there (others have no mint / burn reader).
   * - Ethereum / Base: Transfer events from or to the zero address. On Ethereum a burned amount first goes
   *   to the SmartCoin registrar: the burn is shown under the holder who sent it there. Solana: mint / burn
   *   instructions of the token's transactions (Token-2022). Plain transfers are never counted.
   * - Buttons next to the title filter by chain.
   * ------------------------------------------------------------------------------------------ */
  mintBurn: {
    show: 30, // rows shown, all chains together (the most recent first)
    lookbackHours: 24, // how far back they are searched (a longer window costs many more requests)
  },

  /* ------------------------------------------------------------------------------------------
   * MORPHO
   * - Vaults and markets are discovered through the Morpho API (lists, names, logos only).
   *   Every number is read on-chain.
   * - whitelist: true  -> main list, always read (even if the API is down).
   *   Anything discovered but not whitelisted goes under "Show more".
   * - incentives: true -> Vault V2 only: reads the donation buffer and estimates its runway.
   * - Vaults and markets show the logo of their chain; with two chains or more, buttons next to the
   *   "Vaults" and "Markets" titles filter by chain (Main Vault and totals follow the chain selected).
   * ------------------------------------------------------------------------------------------ */
  morpho: {
    asset: "EURCV",
    // Chains where Morpho is read. A chain is read only when it is enabled (chains.<key>.enabled) and the asset
    // is deployed on it (tokens.EURCV.deployments.<key>): Base is ready and starts by itself once EURCV is there.
    //   morphoBlue  Morpho Blue singleton (same address on Ethereum and Base)
    //   appUrl      vault / market names link to <appUrl>/vault|market/<id>/<slug>
    chains: {
      ethereum: { morphoBlue: "0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb", appUrl: "https://app.morpho.org/ethereum" },
      base: { morphoBlue: "0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb", appUrl: "https://app.morpho.org/base" },
    },
    // Vault shown as "Main Vault" (address); null = the whitelisted vault with the largest deposits of the chain
    // selected with the buttons next to "Vaults" (All = every chain).
    mainVault: null,

    // Whitelist. chain: key of morpho.chains (default "ethereum"). Base vaults / markets go here with chain: "base".

    vaults: [
      { chain: "ethereum", address: "0xbeef0C075Da5D01112AE5cF34d257074fB5DDB2f", label: "Steakhouse Prime EURCV", whitelist: true, incentives: true },
      { chain: "ethereum", address: "0x34eCe536d2ae03192B06c0A67030D1Faf4c0Ba43", label: "EURCV Prime (MEV Capital)", whitelist: true },
      { chain: "ethereum", address: "0xD6d4b804014EF27836dBe9f8f6Bf6c71251548Ec", label: "Belem RWA EURCV", whitelist: true },
      { chain: "ethereum", address: "0xbeef0D24920098C404c7Fc7942ee6d0f66d65D57", label: "Safe x Steakhouse Prime Instant", whitelist: true, incentives: true },
    ],

    // Full 32-byte market ids. Pair names are not unique: there are two cbBTC/EURCV 86% markets
    // (different oracles), and two WBTC and two wstETH ones. Starting whitelist = every market above
    // ~$0.5M supplied on 2026-10-15 (amounts in comments are from that day, for orientation only).
    markets: [
      { chain: "ethereum", id: "0x82053fe2fc3a3d6cb856458948e9c3589e76f20f3a2079606739b517587267ce", whitelist: true }, // cbBTC/EURCV 86% LLTV, oracle 0xbA75FD24.., ~$15.0M
      { chain: "ethereum", id: "0x7a25fb17b8bd83a934ad87d9d1725188fc129992ca816f3145b4ab7f673c98c3", whitelist: true }, // wstETH/EURCV 86% LLTV, oracle 0xF13B2929.., ~$9.6M
      { chain: "ethereum", id: "0xb7a75cabc2e8eadd0bc661340a9e359d9828bed6d5cbbcd64188bca8c01e399e", whitelist: true }, // WBTC/EURCV 86% LLTV, oracle 0x40721232.., ~$5.2M
      // { chain: "ethereum", id: "0x987b2c1979c6cfd6b7833d9b30c09b96ec6de1666579582d8f17730e20dd19b0", whitelist: true }, // mGLOeuro/EURCV 77% LLTV, oracle 0x2b43e079.. (replaced by the 91.5% market below)
      { chain: "ethereum", id: "0x3702495737953ce1c053b4c402912501eaae458f19a5c97ef0e8eb83d625334e", whitelist: true }, // mGLOeuro/EURCV 91.5% LLTV, oracle 0x54310E4a..
      { chain: "ethereum", id: "0xb5f8d5554d85b782d7080314bba3544983755a75eb5c432f5eae1c47c6af4da4", whitelist: true }, // cbBTC/EURCV 86% LLTV, oracle 0xD08d519D.., ~$3.4M
      { chain: "ethereum", id: "0xaa7231d6bee28b578efe38b52e801d5d3067023853342fc06ded437d2a80ef98", whitelist: true }, // EUTBL/EURCV 96.5% LLTV, oracle 0xf071b0a6.., ~$3.0M
      { chain: "ethereum", id: "0x80c97dd236bafc6c5e41e84797efea2853511455f189525a8df70826a38cb282", whitelist: true }, // WBTC/EURCV 86% LLTV, oracle 0xd9547692.., ~$2.0M
      { chain: "ethereum", id: "0x0b352b7550acdb1f39fea4b8f9ef8ac2d7953613b92599610b8fbec8a98a51d1", whitelist: true }, // wstETH/EURCV 86% LLTV, oracle 0x44D6d497.., ~$2.0M
      { chain: "ethereum", id: "0xf135feb27b5f2bd2d54f344fd38dbb5161ff7f0ef4494901fb23f2fe8e58145a", whitelist: true }, // steakUSDC/EURCV 91.5% LLTV, oracle 0x74eC54c1.., ~$0.8M
      { chain: "ethereum", id: "0x36da61bf253b8a7e07888cb96dbcde65001508159928801aeca932a5b5548119", whitelist: true }, // eurSAFO/EURCV 94.5% LLTV, oracle 0x8Bb55b19.., ~$0.7M
    ],
  },

  /* ------------------------------------------------------------------------------------------
   * UNISWAP - whitelisted pools only (v2, v3 or v4), never discovered at runtime.
   * Read on-chain at every block (one multicall): balances, slot0, liquidity, initialized ticks
   * (TickLens) and the Chainlink oracles. Depth, sale impact and the liquidity chart are computed
   * locally from the ticks (no quoter calls). Volume 24 h: GeckoTerminal (CoinGecko's DEX API).
   * LP positions: the pool's Mint/Burn history (one large eth_getLogs, then a few blocks per minute),
   * NFT positions resolved through the NonfungiblePositionManager.
   *   slug          page address: #/defi/uniswap/<slug>
   *   version       "v2" | "v3" | "v4" (default "v3")
   *   address       v2 pair / v3 pool address        id   v4 pool id (bytes32), instead of address
   *   createdBlock  first block of the pool (start of the LP history)
   *   fee           v2 only, in pips (default v2.defaultFee = 3000 = 0.30%)
   *   poolKey       v4 only, optional: { currency0, currency1, fee, tickSpacing, hooks } when the pool has
   *                 no NFT position yet (otherwise read from the PositionManager)
   * Examples:
   *   { slug: "eurcv-usdc-v2", version: "v2", address: "0x...", label: "EURCV/USDC", createdBlock: 0 },
   *   { slug: "eurcv-eurc-v4", version: "v4", id: "0x<64 hex>", label: "EURCV/EURC", createdBlock: 0 },
   * ------------------------------------------------------------------------------------------ */
  uniswap: {
    chain: "ethereum",
    network: "eth", // GeckoTerminal network id
    npm: "0xC36442b4a4522E871399CD717aBDD847Ab11FE88", // NonfungiblePositionManager
    tickLens: "0xbfd8137f7d1516D3ea5cA83523914859ec47F573",
    v2: { defaultFee: 3000 },
    v4: {
      poolManager: "0x000000000004444c5dc75cB358380D2e3dE08A90",
      stateView: "0x7fFE42C4a5DEeA5b0feC41C94C136Cf115597227",
      positionManager: "0xbD216513d74C8cf14cf4747E6AaA6420FF64ee9e",
    },
    appUrl: "https://app.uniswap.org", // pool and position links
    pools: [
      { slug: "eurcv-eurc", version: "v3", address: "0x6d074d42d50399581cc3d303b8024000a7897290", label: "EURCV/EURC", createdBlock: 24584043 },
      { slug: "eurcv-usdc", version: "v3", address: "0x1f195908f2ee7a6fc15d33b30c82298f568e805c", label: "EURCV/USDC", createdBlock: 23469089 },
      { slug: "usdcv-usdc", version: "v3", address: "0x27848b0c260961826c4135e69e6cdd45cfba8257", label: "USDCV/USDC", createdBlock: 23469056 },
    ],

    /** Chainlink feeds (latestRoundData). The first feed that answers, is fresh and agrees with the
     *  next one within maxDeviation is used; otherwise the next one. */
    oracles: {
      EURUSD: {
        maxAgeSec: 93600, // heartbeat 24 h + 2 h margin
        maxDeviation: 0.005, // SVR vs classic: above 0.5% apart, the SVR answer is not used
        feeds: [
          { label: "Chainlink EUR/USD (SVR)", address: "0xB34864138863eD5fB6fC8324e92d10fDa58b9902", decimals: 8 },
          { label: "Chainlink EUR/USD", address: "0xb49f677943BC038e9857d61E7d053CaA2C1734C1", decimals: 8 },
        ],
      },
      USDCUSD: {
        maxAgeSec: 93600,
        feeds: [{ label: "Chainlink USDC/USD", address: "0x37be050e75C7F0a80F0E8abBFC2c4Ff826728cAa", decimals: 8 }],
      },
    },
    /** USD value of one token: an oracle key above or a fixed number. 1 EURC = 1 EUR. */
    usdValue: { EURC: "EURUSD", USDC: "USDCUSD", EURCV: "EURUSD", USDCV: 1 },
    /** Peg target of each CoinVertible, in USD. Deviation = pool price x USD value of the other token / target - 1. */
    peg: { EURCV: "EURUSD", USDCV: 1 },
    pegThresholdsBps: [10, 50], // green below 10 bps, amber 10-50, red above 50
    depthBps: [10, 50, 100], // amount needed to move the price by these bands
    impactSizes: [100000, 500000, 1000000], // sale sizes, in units of the CoinVertible sold
  },

  /* ------------------------------------------------------------------------------------------
   * AGGREGATORS - "Aggregators" section of the DeFi/Uniswap page: EURCV volume routed through DEX
   * aggregators on Ethereum, read on-chain only (no API). Every EURCV transfer, then the receipt of its
   * transaction (JSON-RPC batches): an aggregator takes part when one of its contracts is the tx target,
   * emits a log in the tx, or sends / receives a token in it.
   *   id, label     key and name shown (logo: logos.aggregators[id])
   *   layer         1 intents / solvers (they call the others), 2 routers, 3 RFQ liquidity (called by the others).
   *                 When the tx was not sent to an aggregator, the involved one of the lowest layer is the entry.
   *   contracts     addresses (settlement, routers, reactors...). Add new deployments here.
   *   registry      0x only: Deployer whose ownerOf(feature) / prev(feature) give the current / previous Settler
   *                 (Settlers are redeployed every few weeks); read every cacheTtl["aggregators.registry"], kept.
   * EURCV is exchanged in two places: our Uniswap pools and RFQ market makers. Each trade's EURCV is split by
   * venue: "RFQ" (volume no pool counts) and "Our pools" (already in the pools' volume: shown apart, never added).
   * A trade is counted once in "All aggregators", and in the card of every aggregator that took part:
   *   CoW Protocol -> Bebop = "sent to Bebop" in the CoW card, "via CoW Protocol" in the Bebop card.
   * Addresses checked 2026-11-04 against 30 days of EURCV transactions.
   * ------------------------------------------------------------------------------------------ */
  aggregators: {
    chain: "ethereum",
    token: "EURCV",
    // MAX HISTORY (days, 1 to 30) read on-chain and kept in the browser. 7 keeps the public RPCs comfortable:
    // each extra day costs ~1 eth_getLogs + ~330 receipts (~10 batches) at the first visit. Periods shown:
    // 24h, 7d and, when it is another length, the whole history (e.g. 14 -> 24h / 7d / 14d).
    historyDays: 7,
    receiptBatch: 40, // receipts per JSON-RPC batch, capped by each endpoint's maxBatch
    backfillPauseMs: 2000, // beyond 7 days: pause between two days of history (leaves room to the page's reads)
    tradesShown: 50, // rows of "Latest trades" (per aggregator when filtered)
    list: [
      { id: "bebop", label: "Bebop", layer: 3, contracts: [
        "0xbbbbbBB520d69a9775E85b458C58c648259FAD5F", // BebopSettlement (PMM RFQ)
        "0xbEbEbEb035351f58602E0C1C8B59ECBfF5d5f47b", // JamSettlement
        "0xbeb0b0623f66bE8cE162EbDfA2ec543A522F4ea6", // JamSettlement v2
      ] },
      { id: "0x", label: "0x", layer: 2, contracts: [
        "0x0000000000001fF3684f28c67538d4D072C22734", // AllowanceHolder (0x API swaps are sent here)
        "0xDef1C0ded9bec7F1a1670819833240f027b25EfF", // Exchange Proxy (legacy)
      ], registry: { address: "0x00000000000004533Fe15556B1E086BB1A72cEae", features: [2, 3, 4, 5] } },
      { id: "uniswapx", label: "UniswapX", layer: 1, contracts: [
        "0x00000011F84B9aa48e5f8aA8B9897600006289Be", // V2DutchOrderReactor
        "0x6000da47483062A0D734Ba3dc7576Ce6A0B645C4", // ExclusiveDutchOrderReactor
        "0xe80bF394d190851E215D5F67B67f8F5A52783F1E", // DutchOrderReactor
      ] },
      { id: "cow", label: "CoW Protocol", layer: 1, contracts: [
        "0x9008D19f58AAbD9eD0D60971565AA8510560ab41", // GPv2Settlement
        "0x9da8B48441583a2b93e2eF8213aaD0EC0b392C69", // FlashLoanRouter (settlements with flash loans)
      ] },
      { id: "velora", label: "Velora (ParaSwap)", layer: 2, contracts: [
        "0x6A000F20005980200259B80c5102003040001068", // Augustus v6.2
        "0x000dB803A70511E09dA650D4C0506d0000100000", // Augustus v6.1
        "0xDEF171Fe48CF0115B1d80b88dc8eAB59176FEe57", // Augustus v5
        "0x0000000000bbF5c5Fd284e657F01Bd000933C96D", // Delta v2 (intents, settled by Velora agents)
      ] },
      { id: "1inch", label: "1inch", layer: 2, contracts: [
        "0x111111125421cA6dc452d289314280a0f8842a65", // Aggregation Router v6 (also Fusion / limit orders)
        "0x1111111254EEB25477B68fb85Ed929f73A960582", // Aggregation Router v5
      ] },
      { id: "kyberswap", label: "KyberSwap", layer: 2, contracts: [
        "0x6131B5fae19EA4f9D964eAc0408E4408b66337b5", // MetaAggregationRouterV2
      ] },
    ],
    // Smart-account infrastructure: a tx sent here is the trader's own wallet, not "another route" (ERC-4337 EntryPoints).
    walletContracts: [
      "0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789", // EntryPoint v0.6
      "0x0000000071727De22E5E9d8BAf0edAc6f37da032", // EntryPoint v0.7
      "0x4337084D9E255Ff0702461CF8895CE9E3b5Ff108", // EntryPoint v0.8
    ],
  },

  /* ------------------------------------------------------------------------------------------
   * COINWATCH - market makers and exchanges (CoinVertible/Coinwatch page), Coinwatch public API.
   * Requests only for what the page shows, cached in the browser, refreshed every cacheTtlSec.
   * The data is confidential (Coinwatch terms): keep the dashboard to the team.
   * ------------------------------------------------------------------------------------------ */
  coinwatch: {
    url: "https://coinwatch.co/api/v1",
    // Personal API key "cw_...". WARNING: this file is readable by anyone who can open the site (and
    // anyone with access to the repository). Leave it "" to have each user type his own key on the
    // Coinwatch page once (kept in his browser only).
    apiKey: "",
    maxRps: 1.8, // this key is allowed 120 requests/min (above the 30/min of the public docs): 108/min keeps a margin
    cacheTtlSec: 21600, // 6 h
    depthBps: 100, // depth of the KPIs and tables: everything within +/- 100 bps of mid
    // Unfolded market maker x exchange: liquidity charts. Levels in bps, cumulative (100 = everything between
    // 0 and 100 bps); the left chart uses the widest level, the right one splits a pair into bands between
    // levels. The Coinwatch API documents 50, 100, 150 and 200: a level it refuses is left out (with a note).
    depthBands: [1, 5, 10, 50, 100],
    depthBandsDays: 7, // days shown (the Coinwatch 7-day chart)
    depthBucketHours: 4, // one bar per 4 h (average of the points in it)
    // Coinwatch company and dashboards per token. null = the company's default dashboard; the others hold the
    // BTC / ETH pairs. All dashboards of a token are read and merged (one market). Every amount is shown in the
    // token (EURCV / USDCV). The API gives amounts in USD or in the pair's base asset only:
    // - dashboards of the token's own pairs (default, or a slug starting with the token: "eurcv-..."): base asset;
    // - dashboards where the token is the quote (BTC/EURCV, ETH/EURCV: base asset = BTC / ETH): asked in USD and
    //   divided by the token's USD price as Coinwatch counts it (30-day volume in USD / in the token, default
    //   dashboard). Optional override per slug: amountsIn: { "btc-eurcv": "usd", "eurcv-promo": "base" }.
    tokens: {
      EURCV: { company: "eurcv", dashboards: [null, "btc-eurcv", "eth-eurcv"] },
      USDCV: { company: "usdcv", dashboards: [null, "btc-usdcv", "eth-usdcv"] },
    },
    // Names counted as "our market makers" (depth and volume shares). [] = the market makers of the
    // markets list below, or, if that list is empty, every market maker Coinwatch shows on the dashboard.
    ourMarketMakers: [],
    // Dataset labels that are not a market maker / exchange (matched on their first words: "Remaining"
    // covers "Remaining Depth" and "Remaining Volume", which Coinwatch uses for what the market makers do not provide).
    ignoreLabels: ["Remaining", "Other", "Others", "Unknown", "Unattributed", "Total"],
    spreadUnit: "percent", // spread values: "ratio" (0.0005 = 5 bps), "percent" (0.05 = 5 bps) or "bps"
    // Coinwatch volumes are rolling 24 h totals: "last" = the latest point (volume of the 24 h ending now)
    volume24h: "last",
    volumeBarsDays: 15, // Volume card: one bar per UTC day (= the rolling value at the next midnight UTC)
    // "Trading pairs" tab (every pair Coinwatch reports, by exchange, with its market makers; Excel export):
    //   "public"  = the tab is shown even without a key (it then asks for one)
    //   "private" = shown once a Coinwatch key is entered (here or by the user on the Coinwatch page)
    //   "hidden"  = never shown
    pairsTab: "private",
    // Line colour per exchange (depth by venue chart). Not listed = the main colour of its logo (logos.exchanges),
    // made readable in both themes; a logo without colour (black / white) gets a palette colour.
    // Example: { Kraken: "#7132F5" }
    exchangeColors: {},
    /**
     * Your list of markets per token: exchange -> trading pairs -> market maker(s). Optional.
     * Coinwatch stays the first source of the token pages: the list only completes it (venues or market
     * makers Coinwatch does not track; marked "not in list" / "no Coinwatch data") and says which market makers
     * are "ours" when ourMarketMakers is empty. Names do not need to match Coinwatch exactly ("Bitstamp" finds
     * "Bitstamp by Robinhood", "Uniswap" finds "Uniswap v3 - Ethereum"; "EURCV/EUR" = "EURCV-EUR").
     * A pair with no market maker: []. A venue whose pairs all have [] (a DEX such as Uniswap) is not asked
     * for market maker data (Coinwatch answers 404 there). The Trading pairs tab does not use this list.
     * Example:
     *   EURCV: {
     *     "Bitstamp": { "EURCV/EUR": ["Flowdesk"], "EURCV/USDT": ["Flowdesk", "Flow Traders"] },
     *     "Bitvavo": { "EURCV/EUR": ["Flow Traders"] },
     *     "Uniswap": { "EURCV/USDC": [], "EURCV/USDCV": [] },
     *   },
     */
    markets: {
      EURCV: {},
      USDCV: {},
    },
  },

  /* ------------------------------------------------------------------------------------------
   * LOGOS - files you add in the logos/ folder (SVG recommended; any size or ratio, they are
   * fitted to their slot). A missing file shows a monogram instead. Morpho collateral logos are
   * not listed here: they come automatically from the Morpho API.
   * ------------------------------------------------------------------------------------------ */
  logos: {
    favicon: "logos/forge-favicon.png",
    // top-left logo (36 px high, centred; the sidebar widens to fit it if needed), one file per theme
    brand: { dark: "logos/forge_white.svg", light: "logos/forge_black.svg" },
    brandMark: { dark: "logos/forge_mark_white.svg", light: "logos/forge_mark_black.svg" }, // collapsed sidebar
    tokens: { EURCV: "logos/eurcv.png", USDCV: "logos/usdcv.png", EURC: "logos/eurc.svg", USDC: "logos/usdc.svg" },
    chains: { ethereum: "logos/ethereum.png", base: "logos/base.svg", solana: "logos/solana.png", stellar: "logos/stellar.png", xrpl: "logos/xrpl.png", canton: "logos/canton.svg" },
    nav: { morpho: "logos/morpho.svg", uniswap: "logos/uniswap.svg" }, // sidebar icons (others use built-in icons)
    // Aggregators section (DeFi/Uniswap page), keys = aggregators.list ids. A missing file shows a monogram.
    aggregators: { bebop: "logos/bebop.svg", "0x": "logos/0x.svg", uniswapx: "logos/uniswap.svg", cow: "logos/cow.svg", velora: "logos/velora.svg", "1inch": "logos/1inch.svg", kyberswap: "logos/kyberswap.svg" },
    // Coinwatch page. Keys are matched against the names Coinwatch uses, as whole words ("Uniswap" gets
    // "Uniswap v3 - Ethereum"). The extension does not matter: if logos/kraken.png is missing, .svg / .webp /
    // .jpg are tried too. Any size or ratio.
    marketMakers: { Flowdesk: "logos/flowdesk.svg", "Flow Traders": "logos/flowtraders.svg" },
    exchanges: { Bitvavo: "logos/bitvavo.svg", Bullish: "logos/bullish.svg", Bitstamp: "logos/bitstamp.png", Kraken: "logos/kraken.svg", Uniswap: "logos/uniswap.svg", Bit2Me: "logos/bit2me.svg" },
    // EUR stablecoins of the Monitoring comparison, by DefiLlama id (tickers are not unique: two EURR).
    // Not listed or file missing: DefiLlama's icon (icons.llamao.fi), else the initials. Our tokens use "tokens".
    stablecoins: {
      50: "logos/eurc.svg", // EURC (Circle)
      101: "logos/eure.svg", // EURE (Monerium)
      325: "logos/euri.svg", // EURI (Eurite)
      414: "logos/reur.svg", // REUR (Royal Euro)
      247: "logos/europ.svg", // EUROP (Schuman)
      239: "logos/eurr.svg", // EURR (StablR)
      51: "logos/eurs.svg", // EURS (Stasis)
      274: "logos/eurq.svg", // EURQ (Quantoz)
      91: "logos/ibeur.svg", // IBEUR (Iron Bank)
      436: "logos/eurr-revolut.svg", // EURR (Revolut)
    },
  },
};
