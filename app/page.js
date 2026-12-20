import Link from "next/link";
import { HeroArt, Pin } from "@/components/Art";
import { ArrowRight, Award, Mail, LayoutDashboard, Users } from "lucide-react";
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap intro">
          <div>
            <h1>
              Recognize your
              <br />
              <em>contributors.</em>
            </h1>
            <p>
              Issue badges to your community by email or GitHub username.
              Collect the badges you earn on a board of your own.
            </p>
            <div className="row">
              <Link className="btn primary" href="/studio">
                <Award />
                Issue badges
              </Link>
              <Link className="btn" href="/profile">
                My profile <ArrowRight />
              </Link>
            </div>
          </div>
          <HeroArt />
        </div>
      </section>
      <section className="wrap gallery">
        <div className="between">
          <h2>From issuer to profile</h2>
          <Link href="/docs">How it works →</Link>
        </div>
        <div className="journey">
          {[
            [
              0,
              Users,
              "Create a badge",
              "Issue as yourself or a GitHub organization you administer. Upload artwork or design your own.",
              "/studio",
            ],
            [
              2,
              Mail,
              "Award your team",
              "Paste a list of emails and GitHub usernames. Track each award and its email notification.",
              "/studio",
            ],
            [
              3,
              LayoutDashboard,
              "Show your work",
              "Choose earned badges from your profile and embed your board in a README or website.",
              "/profile",
            ],
          ].map(([id, Icon, name, description, href]) => (
            <Link key={id} href={href} className={"step theme" + id}>
              <Pin id={id} />
              <h3>
                <Icon size={20} />
                {name}
              </h3>
              <p>{description}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
