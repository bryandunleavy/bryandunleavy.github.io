const MARKDOWN_CONTENT_TYPE = "text/markdown; charset=utf-8";

const HOMEPAGE_MARKDOWN = `# Bryan Dunleavy

Bryan Dunleavy is a REALTOR® with eXp Realty, LLC, 220 North Main Street, Suite 542, Greenville, SC 29601. He serves Greenville, Travelers Rest, and Upstate South Carolina. This site is his public hub for identity, contact, and booking.

Bryan helps people buy and sell homes in the Upstate. Public contact: phone/text 864-357-5375, email bryan.dunleavy@exprealty.com. South Carolina license SC #103509. Professional listings site: https://bryandunleavy.exprealty.com/.

## About

Raised in the Upstate, Bryan helps families find where they truly belong. For nearly a decade he has guided people through finding home in Greenville, Travelers Rest, and Upstate South Carolina. The homepage reports a 5.0 rating, 180+ transactions, and 9+ years of experience.

## Booking

Book a 15-minute consult call, a 30-minute consult call, or a 60-minute showing at https://book.bryandunleavy.com. Hours published there: Monday through Saturday, 8 AM to 7 PM Eastern.

- Book a call or showing: https://book.bryandunleavy.com
- MCP discovery: https://book.bryandunleavy.com/.well-known/mcp.json

## How it works

Sellers: 15-minute intro call or 30-minute consultation at https://book.bryandunleavy.com, then an honest pricing and condition review, a preparation and marketing plan, negotiation, and closing. Details: https://bryandunleavy.com/sell.html

Buyers: 15-minute intro call or 30-minute consultation at https://book.bryandunleavy.com, then a neighborhood and search strategy, 60-minute property showings, offer and inspection negotiation, and closing. Details: https://bryandunleavy.com/buy.html

## Compensation

Real estate commissions and broker compensation are fully negotiable and not set by law. Terms are reviewed and agreed in writing upfront: a listing agreement for sellers, and a written buyer representation agreement before touring homes for buyers. Buyer-broker compensation or concessions may be negotiated as part of a transaction. This site does not publish a standard commission rate or fee.

## Contact

- Phone/text: 864-357-5375
- Email: bryan.dunleavy@exprealty.com
- Brokerage: eXp Realty, LLC · 220 North Main Street, Suite 542, Greenville, SC 29601
- Office: 220 North Main Street, Suite 542, Greenville, SC 29601

## Pages

- Home: https://bryandunleavy.com/
- Agent guide: /llms.txt
- About: /about/
- Contact: /contact/
- Privacy: /privacy/
- Buy: /buy.html
- Sell: /sell.html
- Sitemap: /sitemap.xml
- Booking MCP: https://book.bryandunleavy.com/.well-known/mcp.json
`;

const NOT_FOUND_MARKDOWN = `# Page not found

The address you requested does not match a page on bryandunleavy.com. Use one of the links below to continue.

- Home: https://bryandunleavy.com/
- Agent guide: https://bryandunleavy.com/llms.txt
- Sitemap: https://bryandunleavy.com/sitemap.xml
- Book a call or showing: https://book.bryandunleavy.com
`;

function wantsMarkdown(request) {
  const accept = request.headers.get("Accept") || "";
  return accept.toLowerCase().includes("text/markdown");
}

function isHomepagePath(pathname) {
  return pathname === "/" || pathname === "/index.html";
}

function markdownResponse(request, body, status) {
  return new Response(request.method === "HEAD" ? null : body, {
    status,
    headers: {
      "Content-Type": MARKDOWN_CONTENT_TYPE,
      "Vary": "Accept",
    },
  });
}

function withVaryAccept(response) {
  const headers = new Headers(response.headers);
  const existing = headers.get("Vary");
  if (!existing) {
    headers.set("Vary", "Accept");
  } else {
    const tokens = existing.split(",").map((token) => token.trim().toLowerCase());
    if (!tokens.includes("accept") && !tokens.includes("*")) {
      headers.set("Vary", `${existing}, Accept`);
    }
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isRead = request.method === "GET" || request.method === "HEAD";

    if (isRead && isHomepagePath(url.pathname)) {
      if (wantsMarkdown(request)) {
        return markdownResponse(request, HOMEPAGE_MARKDOWN, 200);
      }
      const assetResponse = await env.ASSETS.fetch(request);
      return withVaryAccept(assetResponse);
    }

    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status === 404 && isRead && wantsMarkdown(request)) {
      return markdownResponse(request, NOT_FOUND_MARKDOWN, 404);
    }
    return assetResponse;
  },
};
