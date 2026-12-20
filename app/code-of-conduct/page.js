const sections = [
  {
    title: "1. Purpose",
    content: (
      <p>
        This Code of Conduct outlines the values, ethical standards, and
        expected behaviors for all participants in the OS Pins community,
        including users, contributors, and maintainers.
      </p>
    ),
  },
  {
    title: "2. Our Values",
    content: (
      <ul className="list-disc ml-6">
        <li>Respect and inclusion for all individuals.</li>
        <li>Openness, collaboration, and transparency.</li>
        <li>Commitment to learning and improvement.</li>
      </ul>
    ),
  },
  {
    title: "3. Expected Behaviors",
    content: (
      <ul className="list-disc ml-6">
        <li>
          Be respectful, considerate, and constructive in all interactions.
        </li>
        <li>
          Use inclusive language and be welcoming to diverse perspectives.
        </li>
        <li>Give and gracefully accept constructive feedback.</li>
        <li>Respect privacy and confidentiality.</li>
      </ul>
    ),
  },
  {
    title: "4. Unacceptable Behaviors",
    content: (
      <ul className="list-disc ml-6">
        <li>Harassment, discrimination, or exclusion of any kind.</li>
        <li>Offensive, abusive, or inappropriate language or imagery.</li>
        <li>Personal attacks or threats.</li>
        <li>Disruption of discussions or collaboration.</li>
      </ul>
    ),
  },
  {
    title: "5. Reporting and Enforcement",
    content: (
      <ul className="list-disc ml-6">
        <li>
          If you experience or witness unacceptable behavior, please report it
          via the Contact page or to the project maintainers.
        </li>
        <li>
          All reports will be reviewed and investigated promptly and fairly.
        </li>
        <li>
          Consequences for violations may include warnings, removal from the
          community, or other actions as appropriate.
        </li>
      </ul>
    ),
  },
  {
    title: "6. Scope",
    content: (
      <p>
        This Code of Conduct applies to all OS Pins spaces, including the
        website, repositories, communication channels, and events.
      </p>
    ),
  },
  {
    title: "7. Acknowledgement",
    content: (
      <p>
        By participating in OS Pins, you agree to uphold this Code of Conduct
        and contribute to a positive, inclusive community.
      </p>
    ),
  },
  {
    title: "8. Limitation of Liability",
    content: (
      <p>
        OS Pins and its contributors are not liable for any damages or losses
        arising from violations of this Code of Conduct or participation in the
        community. Participation is at your own risk.
      </p>
    ),
  },
];
export default function Policy() {
  return (
    <section className="wrap copy">
      <h1>Code of conduct</h1>
      {sections.map((s) => (
        <div key={s.title}>
          <h2>{s.title}</h2>
          {s.content}
        </div>
      ))}
    </section>
  );
}
