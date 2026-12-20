import "server-only";
import { after } from "next/server";
import { configured, flush } from "./mail.mjs";
import { db } from "./server";

export function sendQueued() {
  if (configured())
    after(async () => {
      await flush(db());
    });
}
