import { notFound } from "next/navigation";
import { published } from "@/lib/server";
import { Board } from "@/components/Board";
export const dynamic = "force-dynamic";
export default async function PublicBoard({ params }) {
  const { login } = await params;
  const [board] = published(login);
  if (!board) notFound();
  return (
    <section className="wrap page">
      <Board board={board} login={board.login} />
    </section>
  );
}
