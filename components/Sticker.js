import { Pin } from "./Art";
import Image from "next/image";
export function Sticker({ id, award }) {
  if (!award) return typeof id === "number" ? <Pin id={id} /> : null;
  if (award.custom)
    return (
      <Image
        unoptimized
        className="pin"
        alt=""
        width={512}
        height={512}
        src={"/api/art/" + award.badge}
      />
    );
  return <Pin design={award.design} />;
}
