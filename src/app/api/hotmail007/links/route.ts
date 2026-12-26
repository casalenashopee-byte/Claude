import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";
import { encrypt, decrypt } from "@/lib/email-crypto";
import { randomBytes } from "crypto";

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { clientKey, credential, label, folder } = body;

  if (!clientKey || !credential) {
    return NextResponse.json({ error: "Missing clientKey or credential" }, { status: 400 });
  }

  if (typeof clientKey !== "string" || clientKey.length > 200) {
    return NextResponse.json({ error: "Invalid clientKey" }, { status: 400 });
  }

  const credParts = credential.split(":");
  if (credParts.length < 2 || credential.length > 1000) {
    return NextResponse.json({ error: "Invalid credential format" }, { status: 400 });
  }

  const validFolders = ["both", "inbox", "junkemail"];
  if (folder && !validFolders.includes(folder)) {
    return NextResponse.json({ error: "Invalid folder" }, { status: 400 });
  }

  const token = randomBytes(24).toString("hex");
  const encryptedKey = encrypt(clientKey);
  const encryptedCred = encrypt(credential);

  const link = await prisma.emailAccountLink.create({
    data: {
      userId,
      token,
      label: label || credential.split(":")[0],
      encryptedKey,
      encryptedCred,
      folder: folder || "both",
    },
  });

  return NextResponse.json({
    success: true,
    data: {
      id: link.id,
      token: link.token,
      label: link.label,
      folder: link.folder,
      createdAt: link.createdAt,
    },
  });
}

export async function GET(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const links = await prisma.emailAccountLink.findMany({
    where: { userId },
    select: {
      id: true,
      token: true,
      label: true,
      folder: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: links });
}

export async function DELETE(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "Missing link id" }, { status: 400 });
  }

  await prisma.emailAccountLink.deleteMany({
    where: { id, userId },
  });

  return NextResponse.json({ success: true });
}
