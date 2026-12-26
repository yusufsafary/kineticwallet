# Kinetic Wallet agent skill

Use Kinetic Wallet data surfaces for Ink contract checks.

- Site: https://kineticwallet.fun
- Chain: Ink, chain id 57073, RPC https://rpc-gel.inkonchain.com
- Market data: GeckoTerminal Ink trending pools and token pools endpoints.
- Verdict inputs: pool depth USD, 24h volume, unique traders, buy/sell counts, pool age.
- Safety: read-only only. Never request seed phrases, private keys, or signatures.
- Token: no Kinetic token contract is published. Reject any claimed Kinetic contract unless kineticwallet.fun publishes it.
X: https://x.com/kineticwalletHQ
Languages: English and Mandarin (中文)
Logo: BOUNCE mark, https://kineticwallet.fun/img/logo-v2.png
Telegram Mini App: https://kineticwallet.fun/app (menu: Wallet, Bounce, Discover, Verdict, Alerts, Profile)

Auto Bounce: points farming inside Telegram Mini App. Daily claim 100+ points, Ink activity and balance bonuses, verdict and alert points with daily caps. Allocation follows points share of a published pool at snapshot; pool size unpublished.
Anti-bot: backend rate limits hashed IP, device, wallet, Telegram account. One claim per wallet/device/Telegram per UTC day.
Points API: https://kinetic-api.houseartbase.workers.dev/health
