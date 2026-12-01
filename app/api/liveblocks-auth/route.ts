import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { Liveblocks } from "@liveblocks/node";
import { cookies } from "next/headers";

import { CANVAS_ROOM_ID } from "@/constants";

const guestCookie = "canvascraft-guest";

function signGuest(id: string, secret: string) {
  return createHmac("sha256", secret).update(`canvascraft-guest:${id}`).digest("base64url");
}

function readGuest(value: string | undefined, secret: string) {
  const [id, signature, extra] = value?.split(".") ?? [];
  if (!id?.startsWith("guest-") || !signature || extra !== undefined) return;

  const received = Buffer.from(signature);
  const expected = Buffer.from(signGuest(id, secret));
  if (received.length === expected.length && timingSafeEqual(received, expected)) {
    return id;
  }
}

export async function POST(request: Request) {
  const secret = process.env.LIVEBLOCKS_SECRET_KEY;
  if (!secret) {
    return Response.json({ error: "Guest authentication is unavailable." }, { status: 503 });
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid authentication request." }, { status: 400 });
  }
  if ("room" in body && body.room !== CANVAS_ROOM_ID) {
    return Response.json({ error: "This room is unavailable." }, { status: 403 });
  }

  const cookieStore = await cookies();
  const existingGuest = readGuest(cookieStore.get(guestCookie)?.value, secret);
  const guest = existingGuest ?? `guest-${randomUUID()}`;
  const liveblocks = new Liveblocks({ secret });
  const session = liveblocks.prepareSession(guest);
  session.allow(CANVAS_ROOM_ID, session.FULL_ACCESS);
  const { body: token, status } = await session.authorize();

  if (status !== 200) {
    return Response.json({ error: "Unable to start a guest session." }, { status });
  }

  if (!existingGuest) {
    cookieStore.set(guestCookie, `${guest}.${signGuest(guest, secret)}`, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  return new Response(token, {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
