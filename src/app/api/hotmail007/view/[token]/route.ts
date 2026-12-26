import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decrypt } from "@/lib/email-crypto";

const BASE = "https://gapi.hotmail007.com";

const RATE_LIMIT = new Map<string, { count: number; reset: number }>();
const MAX_REQUESTS = 30;
const WINDOW_MS = 60_000;

function checkRate(key: string): boolean {
  const now = Date.now();
  if (RATE_LIMIT.size > 10_000) {
    for (const [k, v] of RATE_LIMIT) {
      if (now > v.reset) RATE_LIMIT.delete(k);
    }
  }
  const entry = RATE_LIMIT.get(key);
  if (!entry || now > entry.reset) {
    RATE_LIMIT.set(key, { count: 1, reset: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_REQUESTS) return false;
  entry.count++;
  return true;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (!checkRate(`view:${ip}`)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Try again in a minute." },
      { status: 429 }
    );
  }

  const link = await prisma.emailAccountLink.findUnique({
    where: { token },
  });

  if (!link) {
    return NextResponse.json({ error: "Link not found" }, { status: 404 });
  }

  let clientKey: string;
  let credential: string;
  try {
    clientKey = decrypt(link.encryptedKey);
    credential = decrypt(link.encryptedCred);
  } catch {
    return NextResponse.json({ error: "Decryption failed" }, { status: 500 });
  }

  const folders: string[] =
    link.folder === "both" ? ["inbox", "junkemail"] : [link.folder];

  const results: Array<{
    folder: string;
    from?: string;
    subject?: string;
    text?: string;
    html?: string;
    receivedAt?: string;
  }> = [];

  for (const folder of folders) {
    try {
      const sp = new URLSearchParams({
        clientKey,
        account: credential,
        folder,
      });
      const res = await fetch(`${BASE}/open/mail/latest?${sp.toString()}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      const data = await res.json();
      if (data.success && data.data && data.data.from) {
        results.push({ folder, ...data.data });
      }
    } catch {}
  }

  return NextResponse.json({
    success: true,
    label: link.label,
    folder: link.folder,
    data: results,
  });
}
