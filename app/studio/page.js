import { account, db } from "@/lib/server";
import { studio } from "@/lib/awards.mjs";
import Studio from "./Studio";
export default async function Page() {
  const user = await account();
  return <Studio badges={user ? studio(db(), user) : []} />;
}
