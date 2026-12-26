import { NextRequest, NextResponse } from "next/server";

const BASE = "https://gapi.hotmail007.com";

const ALLOWED = new Set([
  "/open/balance",
  "/open/stock",
  "/open/buy",
  "/open/mail/latest",
  "/open/orders",
  "/open/order/detail",
  "/api/user/balance",
  "/api/mail/getStock",
  "/api/mail/getMail",
  "/v1/mail/getFirstMail",
]);

const RATE_LIMIT = new Map<string, { count: number; reset: number }>();
const MAX_REQUESTS = 60;
const WINDOW_MS = 60_000;

function checkRate(ip: string): boolean {
  const now = Date.now();
  const entry = RATE_LIMIT.get(ip);
  if (!entry || now > entry.reset) {
    RATE_LIMIT.set(ip, { count: 1, reset: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_REQUESTS) return false;
  entry.count++;
  return true;
}

function handleRequest(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (!checkRate(ip)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Try again in a minute." },
      { status: 429 }
    );
  }

  const sp = req.nextUrl.searchParams;
  const endpoint = sp.get("endpoint");
  if (!endpoint) {
    return NextResponse.json({ error: "Missing endpoint" }, { status: 400 });
  }

  if (!ALLOWED.has(endpoint)) {
    return NextResponse.json({ error: "Endpoint not allowed" }, { status: 403 });
  }

  const forwardParams = new URLSearchParams();
  sp.forEach((value, key) => {
    if (key !== "endpoint") forwardParams.set(key, value);
  });

  const url = `${BASE}${endpoint}?${forwardParams.toString()}`;

  return fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  })
    .then((res) => res.json())
    .then((data) => NextResponse.json(data))
    .catch((e) =>
      NextResponse.json(
        { error: "Failed to reach hotmail007 API", detail: String(e) },
        { status: 502 }
      )
    );
}

export async function GET(req: NextRequest) {
  return handleRequest(req);
}

export async function POST(req: NextRequest) {
  return handleRequest(req);
}
