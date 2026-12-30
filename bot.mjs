import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { exec } from "node:child_process";

const API = "https://discord.com/api/v10";

async function apiRequest(path, token, options = {}) {
    const res = await fetch(`${API}${path}`, {
        ...options,
        headers: {
            "Authorization": `Bot ${token}`,
            "Content-Type": "application/json",
            ...(options.headers ?? {})
        }
    });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch {}
    if (!res.ok) {
        throw new Error(`Discord API ${res.status}: ${text}`);
    }
    return json;
}

async function main() {
    console.log("==========================================================");
    console.log("   DISCORD OFFICIAL </> ACTIVE DEVELOPER BADGE BOT");
    console.log("==========================================================\n");
    console.log("1. Go to: https://discord.com/developers/applications");
    console.log("2. Click 'New Application' -> Give any name -> Create");
    console.log("3. Left menu -> 'Bot' -> Click 'Reset Token' -> Copy Token\n");

    const rl = readline.createInterface({ input, output });
    let token = (process.argv[2] || process.env.DISCORD_BOT_TOKEN || "").trim();
    if (!token) {
        token = (await rl.question("Paste your Bot Token here and press Enter: ")).trim().replace(/^["']|["']$/g, "");
    }
    rl.close();

    if (!token) {
        console.error("No token provided. Exiting.");
        process.exit(1);
    }

    console.log("\n[+] Verifying Bot Token & Application...");
    const app = await apiRequest("/oauth2/applications/@me", token);
    const botUser = await apiRequest("/users/@me", token);
    console.log(`[+] Logged in as: ${botUser.username} (App ID: ${app.id})`);

    console.log("[+] Registering /ping slash command...");
    await apiRequest(`/applications/${app.id}/commands`, token, {
        method: "PUT",
        body: JSON.stringify([
            {
                name: "ping",
                description: "Unlock the official Discord Active Developer Badge",
                type: 1
            }
        ])
    });

    const inviteUrl = `https://discord.com/oauth2/authorize?client_id=${app.id}&permissions=2048&scope=bot%20applications.commands`;
    console.log("\n==========================================================");
    console.log("STEP 1: Invite this bot to your own Discord server");
    console.log("        ( make sure Community is enabled in Server Settings -> Community )");
    console.log(`Invite URL:\n${inviteUrl}`);
    console.log("==========================================================\n");

    try { exec(`start "" "${inviteUrl}"`); } catch {}

    console.log("[+] Connecting to Discord Gateway... Waiting for you to run /ping in your server!");

    const ws = new WebSocket("wss://gateway.discord.gg/?v=10&encoding=json");
    let heartbeatTimer = null;
    let lastSeq = null;

    ws.addEventListener("message", async (event) => {
        const payload = JSON.parse(String(event.data));
        const { op, t, d, s } = payload;
        if (s !== null && s !== undefined) lastSeq = s;

        if (op === 10) {
            const interval = d.heartbeat_interval;
            heartbeatTimer = setInterval(() => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({ op: 1, d: lastSeq }));
                }
            }, interval);

            ws.send(JSON.stringify({
                op: 2,
                d: {
                    token,
                    intents: 0,
                    properties: {
                        os: "windows",
                        browser: "agy-active-dev",
                        device: "agy-active-dev"
                    }
                }
            }));
        } else if (t === "READY") {
            console.log(`[READY] Bot is ONLINE! Go to your Discord server and type: /ping`);
        } else if (t === "INTERACTION_CREATE" && d?.data?.name === "ping") {
            await fetch(`${API}/interactions/${d.id}/${d.token}/callback`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: 4,
                    data: {
                        content: "✅ **Pong!** Your `/ping` slash command has been recorded by Discord!\n\n1. Make sure **User Settings › Data & Privacy › Use data to improve Discord** is **ON**.\n2. Wait up to **24 hours** for Discord to register the command.\n3. Claim your permanent **</>** badge here: https://discord.com/developers/active-developer"
                    }
                })
            });
            console.log("\n==========================================================");
            console.log("SUCCESS! /ping command executed and recorded by Discord!");
            console.log("Wait ~24 hours, then claim your </> badge at:");
            console.log("https://discord.com/developers/active-developer");
            console.log("==========================================================\n");
        }
    });

    ws.addEventListener("close", (e) => {
        if (heartbeatTimer) clearInterval(heartbeatTimer);
        console.log(`Gateway closed (code ${e.code}).`);
    });
}

main().catch((err) => {
    console.error("\n[ERROR]", err.message || err);
    process.exit(1);
});
