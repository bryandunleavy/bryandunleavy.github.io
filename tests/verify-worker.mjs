import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";

const HOST = "127.0.0.1";
const PORT = 8799;
const BASE = `http://${HOST}:${PORT}`;

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function waitForServer(child, timeoutMs = 120000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (child.exitCode !== null) {
      throw new Error(`wrangler dev exited early with code ${child.exitCode}`);
    }
    try {
      const response = await fetch(`${BASE}/llms.txt`);
      if (response.ok) {
        return;
      }
    } catch {
      // Server is still starting.
    }
    await delay(500);
  }
  throw new Error("Timed out waiting for wrangler dev");
}

async function request(path, { method = "GET", accept } = {}) {
  const headers = {};
  if (accept) {
    headers.Accept = accept;
  }
  return fetch(`${BASE}${path}`, { method, headers, redirect: "manual" });
}

function header(response, name) {
  return response.headers.get(name) || "";
}

async function runChecks() {
  const markdownHome = await request("/", { accept: "text/markdown" });
  const markdownHomeBody = await markdownHome.text();
  assert(markdownHome.status === 200, `GET / markdown status ${markdownHome.status}`);
  assert(
    header(markdownHome, "content-type").toLowerCase() === "text/markdown; charset=utf-8",
    `GET / markdown content-type ${header(markdownHome, "content-type")}`,
  );
  assert(
    header(markdownHome, "vary").toLowerCase().includes("accept"),
    `GET / markdown vary ${header(markdownHome, "vary")}`,
  );
  assert(markdownHomeBody.includes("Bryan Dunleavy"), "markdown homepage missing name");
  assert(markdownHomeBody.includes("REALTOR®"), "markdown homepage missing REALTOR®");
  assert(markdownHomeBody.includes("eXp Realty, LLC"), "markdown homepage missing brokerage");
  assert(markdownHomeBody.includes("Greenville"), "markdown homepage missing Greenville");
  assert(markdownHomeBody.includes("Travelers Rest"), "markdown homepage missing Travelers Rest");
  assert(markdownHomeBody.includes("https://book.bryandunleavy.com"), "markdown homepage missing booking URL");
  assert(markdownHomeBody.includes("fully negotiable"), "markdown homepage missing negotiable compensation");
  assert(markdownHomeBody.includes("not set by law"), "markdown homepage missing compensation-not-set-by-law");
  assert(markdownHomeBody.includes("listing agreement"), "markdown homepage missing listing agreement");
  assert(markdownHomeBody.includes("buyer representation agreement"), "markdown homepage missing buyer representation agreement");
  assert(markdownHomeBody.includes("60-minute property showings"), "markdown homepage missing buyer showing step");
  assert(markdownHomeBody.includes("pricing and condition review"), "markdown homepage missing seller pricing step");
  assert(markdownHomeBody.includes("864-357-5375"), "markdown homepage missing phone");
  assert(markdownHomeBody.includes("bryan.dunleavy@exprealty.com"), "markdown homepage missing email");
  assert(
    markdownHomeBody.includes("220 North Main Street, Suite 542, Greenville, SC 29601"),
    "markdown homepage missing office",
  );
  for (const link of [
    "/llms.txt",
    "/about/",
    "/contact/",
    "/privacy/",
    "/sitemap.xml",
    "/buy.html",
    "/sell.html",
    "https://book.bryandunleavy.com/.well-known/mcp.json",
  ]) {
    assert(markdownHomeBody.includes(link), `markdown homepage missing ${link}`);
  }

  const htmlHome = await request("/", { accept: "text/html" });
  const htmlHomeBody = await htmlHome.text();
  assert(htmlHome.status === 200, `GET / html status ${htmlHome.status}`);
  assert(
    header(htmlHome, "content-type").toLowerCase().includes("text/html"),
    `GET / html content-type ${header(htmlHome, "content-type")}`,
  );
  assert(
    header(htmlHome, "vary").toLowerCase().includes("accept"),
    `GET / html vary ${header(htmlHome, "vary")}`,
  );
  assert(htmlHomeBody.includes("<html"), "GET / html body is not HTML");
  assert(htmlHomeBody.includes("fully negotiable"), "HTML homepage missing negotiable compensation");
  assert(htmlHomeBody.includes("not set by law"), "HTML homepage missing compensation-not-set-by-law");
  assert(htmlHomeBody.includes("How it works"), "HTML homepage missing process heading");

  const markdownIndex = await request("/index.html", { accept: "TEXT/MARKDOWN" });
  assert(markdownIndex.status === 200, `GET /index.html markdown status ${markdownIndex.status}`);
  assert(
    header(markdownIndex, "content-type").toLowerCase() === "text/markdown; charset=utf-8",
    `GET /index.html markdown content-type ${header(markdownIndex, "content-type")}`,
  );

  const markdown404 = await request("/this-page-does-not-exist-xyz", { accept: "text/markdown" });
  const markdown404Body = await markdown404.text();
  assert(markdown404.status === 404, `markdown 404 status ${markdown404.status}`);
  assert(
    header(markdown404, "content-type").toLowerCase() === "text/markdown; charset=utf-8",
    `markdown 404 content-type ${header(markdown404, "content-type")}`,
  );
  assert(
    header(markdown404, "vary").toLowerCase().includes("accept"),
    `markdown 404 vary ${header(markdown404, "vary")}`,
  );
  assert(markdown404Body.length > 20, "markdown 404 body is too short");
  for (const link of [
    "https://bryandunleavy.com/",
    "https://bryandunleavy.com/llms.txt",
    "https://bryandunleavy.com/sitemap.xml",
    "https://book.bryandunleavy.com",
  ]) {
    assert(markdown404Body.includes(link), `markdown 404 missing ${link}`);
  }

  const html404 = await request("/this-page-does-not-exist-xyz", { accept: "text/html" });
  assert(html404.status === 404, `html 404 status ${html404.status}`);

  const publicPaths = [
    "/llms.txt",
    "/og.png",
    "/about/",
    "/contact/",
    "/privacy/",
    "/robots.txt",
    "/sitemap.xml",
    "/buy",
    "/sell",
    "/images/1.jpg",
    "/images/family-hero.jpg",
    "/signature-assets/profile.jpg",
    "/signature-assets/icon-x.png",
    "/signature-assets/aoh-logo.png",
  ];
  for (const path of publicPaths) {
    const response = await request(path);
    assert(response.status === 200, `${path} status ${response.status}`);
  }

  const llms = await request("/llms.txt");
  const llmsBody = await llms.text();
  assert(llmsBody.includes("fully negotiable"), "llms.txt missing negotiable compensation");
  assert(llmsBody.includes("not set by law"), "llms.txt missing compensation-not-set-by-law");
  assert(llmsBody.includes("listing agreement"), "llms.txt missing listing agreement");
  assert(llmsBody.includes("buyer representation agreement"), "llms.txt missing buyer representation agreement");
  assert(llmsBody.includes("https://bryandunleavy.com/buy.html"), "llms.txt missing buy page");
  assert(llmsBody.includes("https://bryandunleavy.com/sell.html"), "llms.txt missing sell page");

  const buyHtmlRedirect = await request("/buy.html");
  assert(
    buyHtmlRedirect.status === 307 || buyHtmlRedirect.status === 200,
    `/buy.html status ${buyHtmlRedirect.status}`,
  );

  const buyPage = await request("/buy");
  const buyBody = await buyPage.text();
  assert(buyPage.status === 200, `/buy status ${buyPage.status}`);
  assert(buyBody.includes("How buying with Bryan works"), "buy page missing buyer process");
  assert(buyBody.includes("written buyer representation agreement"), "buy page missing buyer agreement");
  assert(buyBody.includes("fully negotiable"), "buy page missing negotiable compensation");
  assert(buyBody.includes("not set by law"), "buy page missing compensation-not-set-by-law");
  assert(buyBody.includes("https://book.bryandunleavy.com"), "buy page missing booking URL");

  const sellHtmlRedirect = await request("/sell.html");
  assert(
    sellHtmlRedirect.status === 307 || sellHtmlRedirect.status === 200,
    `/sell.html status ${sellHtmlRedirect.status}`,
  );

  const sellPage = await request("/sell");
  const sellBody = await sellPage.text();
  assert(sellPage.status === 200, `/sell status ${sellPage.status}`);
  assert(sellBody.includes("How selling with Bryan works"), "sell page missing seller process");
  assert(sellBody.includes("written listing agreement"), "sell page missing listing agreement");
  assert(sellBody.includes("fully negotiable"), "sell page missing negotiable compensation");
  assert(sellBody.includes("not set by law"), "sell page missing compensation-not-set-by-law");
  assert(sellBody.includes("https://book.bryandunleavy.com"), "sell page missing booking URL");

  const headMarkdown = await request("/", { method: "HEAD", accept: "text/markdown" });
  assert(headMarkdown.status === 200, `HEAD / markdown status ${headMarkdown.status}`);
  assert(
    header(headMarkdown, "content-type").toLowerCase() === "text/markdown; charset=utf-8",
    `HEAD / markdown content-type ${header(headMarkdown, "content-type")}`,
  );

  console.log("All worker verification checks passed.");
}

const child = spawn(
  "npx",
  ["wrangler", "dev", "--ip", HOST, "--port", String(PORT), "--local"],
  {
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
    env: { ...process.env, WRANGLER_SEND_METRICS: "false" },
  },
);

let output = "";
child.stdout.on("data", (chunk) => {
  output += chunk.toString();
});
child.stderr.on("data", (chunk) => {
  output += chunk.toString();
});

try {
  await waitForServer(child);
  await runChecks();
} catch (error) {
  console.error(output);
  throw error;
} finally {
  if (child.pid) {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      child.kill("SIGTERM");
    }
    await Promise.race([once(child, "exit"), delay(5000)]);
    if (child.exitCode === null) {
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        child.kill("SIGKILL");
      }
    }
  }
}
