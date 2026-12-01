import { Liveblocks } from "@liveblocks/node";

import { auth } from "@/auth";
import { CANVAS_ROOM_ID, isBoardId } from "@/constants";

export async function POST(request: Request) {
  const user = (await auth())?.user;
  if (!user?.id) {
    return Response.json({ error: "Sign in with Google to join this board." }, { status: 401 });
  }

  const secret = process.env.LIVEBLOCKS_SECRET_KEY;
  if (!secret) {
    return Response.json({ error: "Board authentication is unavailable." }, { status: 503 });
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid authentication request." }, { status: 400 });
  }
  const room = "room" in body ? body.room : CANVAS_ROOM_ID;
  if (room !== CANVAS_ROOM_ID && !(typeof room === "string" && room.startsWith("board-") && isBoardId(room.slice(6)))) {
    return Response.json({ error: "This room is unavailable." }, { status: 403 });
  }

  const liveblocks = new Liveblocks({ secret });
  const session = liveblocks.prepareSession(`google-${user.id}`, {
    userInfo: { name: user.name || "CanvasCraft user", ...(user.image ? { avatar: user.image } : {}) },
  });
  session.allow(room, session.FULL_ACCESS);
  const { body: token, status } = await session.authorize();

  if (status !== 200) {
    return Response.json({ error: "Unable to start a board session." }, { status });
  }

  return new Response(token, {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
