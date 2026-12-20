import { notFound } from "next/navigation";
import { account, db } from "@/lib/server";
import { invitation, inventory } from "@/lib/awards.mjs";
import { Sticker } from "@/components/Sticker";
import Claim from "./Claim";
import Link from "next/link";
export default async function Page({ params }) {
  const { token } = await params;
  const link = invitation(db(), token);
  if (!link) notFound();
  const user = await account();
  const award =
    user && inventory(db(), user.id).find((a) => a.badge === link.badge);
  return (
    <section className="wrap center credential">
      <Sticker award={link} />
      <h1>{link.name}</h1>
      <p>
        Issued by{" "}
        <a href={"https://github.com/" + link.issuer}>@{link.issuer}</a>
      </p>
      <p>{link.description}</p>
      {award ? (
        <Link className="btn primary" href={"/badge/" + award.id}>
          View your award
        </Link>
      ) : link.closed || !link.remaining ? (
        <p>This invitation is closed or fully claimed.</p>
      ) : (
        <>
          <p>
            {link.recipient
              ? "Reserved for @" + link.recipient
              : link.remaining + " claims remaining"}
            . Claiming creates a shareable record with your GitHub username and
            claim date.
          </p>
          {user ? (
            <Claim token={token} />
          ) : (
            <a
              className="btn primary"
              href={"/api/auth/github?next=/claim/" + token}
            >
              Sign in to claim
            </a>
          )}
        </>
      )}
    </section>
  );
}
