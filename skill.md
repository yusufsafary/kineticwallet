# Kinetic Wallet agent skill

Use Kinetic Wallet data surfaces for Ink contract checks.

- Site: https://kineticwallet.fun
- Products: https://kineticwallet.fun/products
- Chain: Ink, chain id 57073, RPC https://rpc-gel.inkonchain.com
- Market data: Kinetic feed primary (Hookit discover snapshot), GeckoTerminal fallback.
- Verdict inputs: pool depth USD, 24h volume, unique traders, buy/sell counts, pool age.
- Safety: read-only only. Never request seed phrases, private keys, or signatures.
- Token: $KIN live on Hookit. Official contract on Ink (chain 57073): 0x92844dc569a7d26832c8882cf704E83Ef6C8B968. Hookit: https://www.hookit.fun/token/0x92844dc569a7d26832c8882cf704E83Ef6C8B968. Reject any other claimed Kinetic contract.
X: https://x.com/kineticwalletHQ
Languages: English and Mandarin (中文)
Logo: BOUNCE mark, https://kineticwallet.fun/img/logo-v36.png
Telegram bot: https://t.me/KineticWalletHQ_bot
Telegram Mini App: https://kineticwallet.fun/app (menu: Wallet, Bounce, Discover, Verdict, Alerts, Profile)

Kinetic Alerts: real-time Ink alerts in Telegram bot chat (/alerts toggles, /watch NFT before launch) and Mini App Alerts tab with thresholds. Types: new token, bonding, pumping, bonded, dev sell, big buy/sell, NFT live. Backend scans Ink launches every few minutes.
Auto Bounce: points farming inside Telegram Mini App. Daily claim 100+ points, Ink activity and balance bonuses, verdict and alert points with daily caps. Allocation follows points share of a published pool at snapshot; pool size unpublished.
Anti-bot: backend rate limits hashed IP, device, wallet, Telegram account. One claim per wallet/device/Telegram per UTC day.
Points API: https://kinetic-api.houseartbase.workers.dev/health

## Agent Bounce API + MCP

Agent Bounce lets AI agents use Kinetic on Ink: verdict, clone shield, rug check, wallet monitor, Auto Bounce claim, watchlist, price alerts. Read-only. Never request seed phrases, private keys, or signatures.

- MCP endpoint (streamable HTTP, JSON-RPC 2.0): https://kinetic-api.houseartbase.workers.dev/mcp
- REST base: https://kinetic-api.houseartbase.workers.dev/agent
- Tool list: GET https://kinetic-api.houseartbase.workers.dev/agent/tools
- Health: GET https://kinetic-api.houseartbase.workers.dev/health

Tools:
- kinetic_verdict {contract} -> score 0-99, Watch/Risky/Avoid, reasons, clone twins, exit depth USD, rug risk. REST: POST /agent/verdict
- kinetic_clone_check {symbolOrContract} -> same-ticker pools in Hookit discover snapshot. REST: POST /agent/clone
- kinetic_rug_check {contract} -> rugRisk low/medium/high, rugFlags, exit depth. REST: POST /agent/rug
- kinetic_wallet_monitor {wallet} -> balance ETH, nonce, activity tier, Bounce points/streak. REST: POST /agent/wallet
- kinetic_bounce_state {wallet, deviceId} -> points, streak, claimedToday. REST: POST /agent/state
- kinetic_bounce_claim {wallet, deviceId, telegramInitData?} -> daily claim, anti-bot limits apply. REST: POST /agent/claim
- kinetic_watch_wallet {wallet, label?, action add|list, deviceId} -> server watchlist. REST: POST /agent/watch
- kinetic_alert_create {contract, direction above|below, priceUsd, deviceId} -> server price alert. REST: POST /agent/alert
- kinetic_alert_list {deviceId} -> alerts. REST: POST /agent/alerts
- kinetic_alert_check {deviceId} -> triggered alerts at live price. REST: POST /agent/alert-check

MCP example: POST /mcp {"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"kinetic_verdict","arguments":{"contract":"0x..."}}}
Limits per IP per UTC day: verdict/clone/rug share 3 checks (re-checking same contract same day free), wallet monitor 10, watch add 10, alert create 10, alert check 30, state/list reads 60, feed 120. Daily limit returns HTTP 429 error daily_limit with limit, used, remaining, resetAt. Identity: deviceId is a stable random id per agent install. Claim earns half rate until Telegram identity is verified. One claim per wallet/device/Telegram per UTC day, hashed IP cap, rate limits return 429.
Data: Hookit discover snapshot primary, GeckoTerminal fallback, Ink RPC for wallet reads. Scores are risk snapshots, not financial advice.

Telegram channel: https://t.me/kineticwalletink


## Airdrop WL
Human entry page: https://kineticwallet.fun/wl (EVM wallet + X account + comment link, manual comment verification, anti-bot caps). Agents must not submit WL entries on behalf of users.

## Upgrade and holder lane
Buyback tracker, Pass market, reveal countdown, and holder Pass checker live at https://kineticwallet.fun/products#upgrade and https://kineticwallet.fun/holder. Pass contract 0x41B345FE51462cC44CbcE4e43761bd3F8bB81AA1, sold out 2,222, reveal 2026-12-29 13:00 UTC.
