import { notFound } from "next/navigation";

import { auth, signIn } from "@/auth";
import { CANVAS_ROOM_ID, isBoardId } from "@/constants";
import SignInScreen from "@/components/SignInScreen";
import Editor from "./Editor";
import Room from "./Room";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ board?: string | string[] }>;
}) {
  const { board } = await searchParams;
  if (board !== undefined && !isBoardId(board)) notFound();
  const session = await auth();
  if (!session?.user?.id) {
    const redirectTo = board ? `/?board=${board}` : "/";
    return (
      <SignInScreen action={async () => {
        "use server";
        await signIn("google", { redirectTo });
      }} />
    );
  }

  const roomId = board ? `board-${board}` : CANVAS_ROOM_ID;
  return (
    <Room key={roomId} roomId={roomId}>
      <Editor />
    </Room>
  );
}
