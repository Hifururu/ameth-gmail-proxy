import express from "express";
import fetch from "node-fetch";

const app = express();
const APPS_URL   = process.env.APPS_URL;
const APPS_TOKEN = process.env.APPS_TOKEN;
const PORT       = process.env.PORT || 8080;

async function forward(res, extraQuery) {
  try {
    const url = new URL(APPS_URL);
    for (const [k, v] of Object.entries(extraQuery)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
    if (!url.searchParams.has("token")) url.searchParams.set("token", APPS_TOKEN);

    const r = await fetch(url.toString(), { method: "GET" });
    const text = await r.text();
    res.status(r.status).type("application/json").send(text);
  } catch (e) {
    res.status(500).json({ error: "proxy_error", detail: String(e) });
  }
}

app.get("/health", async (req, res) => {
  await forward(res, { cmd: "health" });
});

app.get("/gmail/list", async (req, res) => {
  const q   = req.query.q   ?? "is:unread";
  const max = req.query.max ?? "10";
  await forward(res, { cmd: "gmail_list", q, max });
});

app.listen(PORT, () => console.log(`Proxy on :${PORT}`));
