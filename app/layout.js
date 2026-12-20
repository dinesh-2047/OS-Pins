import { inventory } from "@/lib/awards.mjs";
import "./globals.css";
import "@fontsource-variable/nunito/index.css";
import "@fontsource-variable/dm-sans/index.css";
import { account, config, read, db } from "@/lib/server";
import { Shell } from "@/components/Shell";
export const metadata = {
  title: "OS Pins • Open source pinboards",
  description:
    "Collect developer pins, celebrate open source milestones and share your pinboard.",
};
export default async function Layout({ children }) {
  const user = await account();
  return (
    <html lang="en">
      <body>
        <Shell
          user={user}
          awards={user ? inventory(db(), user.id) : []}
          initial={user ? read(user.id) : null}
          configured={!!config()}
        >
          {children}
        </Shell>
      </body>
    </html>
  );
}
