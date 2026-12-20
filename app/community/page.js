import { Sticker } from "@/components/Sticker";
import { published } from "@/lib/server";
import Link from "next/link";
import { Pin } from "@/components/Art";
export const dynamic = "force-dynamic";
export default function Community() {
  const boards = published();
  return (
    <section className="wrap page">
      <h1>Community</h1>
      <p>Recently updated, public pinboards.</p>
      {boards.length ? (
        <div className="grid">
          {boards.map((b) => (
            <Link
              key={b.login}
              href={"/u/" + b.login}
              className={"mini theme" + b.theme}
            >
              <div>
                {b.ids.slice(0, 3).map((id) => (
                  <Sticker
                    key={id}
                    id={id}
                    award={b.awards.find((a) => a.id === id)}
                  />
                ))}
              </div>
              <h3>{b.name || b.login}</h3>@{b.login} · {b.ids.length} pins
            </Link>
          ))}
        </div>
      ) : (
        <div className="center">
          <Pin id={3} />
          <h2>Be the first to publish a board</h2>
          <p>Sign in and choose Share on your board to list it here.</p>
          <Link href="/profile" className="btn primary">
            My board
          </Link>
        </div>
      )}
    </section>
  );
}
