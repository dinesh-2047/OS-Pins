import { account, db } from "@/lib/server";
import { studio } from "@/lib/awards.mjs";
import { issuers } from "@/lib/delivery.mjs";
import { configured } from "@/lib/mail.mjs";
import Studio from "./Studio";
export default async function Page({ searchParams }) {
  const user = await account();
  const options = user ? issuers(db(), user) : [];
  const query = await searchParams;
  const issuer =
    options.find((i) => i.id === Number(query.issuer)) || options[0];
  return (
    <Studio
      key={issuer?.id}
      issuer={issuer}
      options={options}
      mailEnabled={configured()}
      badges={issuer ? studio(db(), issuer) : []}
    />
  );
}
