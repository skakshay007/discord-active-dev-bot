# Discord Active Developer Badge Bot (`</>` Slash Command CLI)

A zero-dependency **Node.js (ES Modules)** interactive CLI utility that registers a Discord Application `/ping` global slash command via **Discord REST API v10**, connects directly to the **Discord WebSocket Gateway v10**, and responds to `/ping` interactions so developers can unlock the official Discord **`</>` Active Developer Badge**.

---

## Features

- **Zero External NPM Packages**: Uses native Node.js `fetch`, `WebSocket`, and `node:readline/promises` (Node.js v22+).
- **No Hardcoded Secrets**: Reads `DISCORD_BOT_TOKEN` securely from environment variables, CLI argument, or interactive prompt at runtime.
- **Automatic Slash Command Registration**: Registers `/ping` (`PUT /applications/{id}/commands`) and generates the exact OAuth2 invite URL automatically.
- **Native Gateway Heartbeat**: Maintains live Discord Gateway v10 heartbeat (`op: 1` / `op: 10`) and handles `INTERACTION_CREATE` events immediately.

---

## Usage

1. Create an application and bot token at the [Discord Developer Portal](https://discord.com/developers/applications).
2. Clone and run:
   ```bash
   git clone https://github.com/skakshay007/discord-active-dev-bot.git
   cd discord-active-dev-bot
   node bot.mjs
   ```
   *(On Windows, you can also double-click `run-active-dev-bot.bat`.)*
3. Paste your bot token when prompted, invite the bot using the generated OAuth2 link into a Community-enabled server, and run `/ping`.

---

## Author

**Kamalanathan Akshayan** — [@skakshay007](https://github.com/skakshay007)
