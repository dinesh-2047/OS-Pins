import { notFound } from "next/navigation";
import { db } from "@/lib/server";
import { certificate } from "@/lib/awards.mjs";
import { Sticker } from "@/components/Sticker";
import Certificate from "./Certificate";
export default async function Page({ params }) {
  const { id } = await params;
  const award = certificate(db(), id);
  if (!award) notFound();
  return (
    <section className="wrap center credential">
      <Sticker award={award} />
      <strong>{award.revoked ? "Revoked award" : "Active award"}</strong>
      <h1>{award.name}</h1>
      <p>
        Issued by{" "}
        <a href={"https://github.com/" + award.issuer}>@{award.issuer}</a> to{" "}
        <a href={"https://github.com/" + award.recipient}>@{award.recipient}</a>{" "}
        on {new Date(award.issued).toISOString().slice(0, 10)}
      </p>
      <p>{award.description}</p>
      {!award.revoked && <Certificate id={id} name={award.name} />}
    </section>
  );
}
