import { NextRequest, NextResponse } from "next/server";

const BASE = "https://gapi.hotmail007.com";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const endpoint = sp.get("endpoint");
  if (!endpoint) {
    return NextResponse.json({ error: "Missing endpoint" }, { status: 400 });
  }

  const allowed = [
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
  ];

  if (!allowed.includes(endpoint)) {
    return NextResponse.json({ error: "Endpoint not allowed" }, { status: 403 });
  }

  const forwardParams = new URLSearchParams();
  sp.forEach((value, key) => {
    if (key !== "endpoint") forwardParams.set(key, value);
  });

  const url = `${BASE}${endpoint}?${forwardParams.toString()}`;

  try {
    const res = await fetch(url, {
      headers: { "Accept": "application/json" },
      cache: "no-store",
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { error: "Failed to reach hotmail007 API", detail: String(e) },
      { status: 502 }
    );
  }
}
