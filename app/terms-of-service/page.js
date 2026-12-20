const sections = [
  {
    title: "1. Acceptance of Terms",
    content: (
      <p>
        By accessing or using OS Pins, you agree to be bound by these Terms of
        Service and all applicable laws and regulations.
      </p>
    ),
  },
  {
    title: "2. Use of the Platform",
    content: (
      <ul className="list-disc ml-6">
        <li>
          You may use OS Pins to showcase achievements and create badge
          collections.
        </li>
        <li>
          You must not misuse the platform or attempt to disrupt its operation.
        </li>
      </ul>
    ),
  },
  {
    title: "3. User Content",
    content: (
      <ul className="list-disc ml-6">
        <li>You are responsible for any content you upload or share.</li>
        <li>
          Content must not violate any laws or infringe on the rights of others.
        </li>
      </ul>
    ),
  },
  {
    title: "4. Privacy",
    content: (
      <p>
        Your privacy is important to us. Please review our Privacy Policy for
        details on how your information is handled.
      </p>
    ),
  },
  {
    title: "5. Intellectual Property",
    content: (
      <ul className="list-disc ml-6">
        <li>
          All badges, designs, and content provided by OS Pins are protected by
          copyright and intellectual property laws.
        </li>
        <li>
          You may not copy, modify, or distribute our content without
          permission.
        </li>
      </ul>
    ),
  },
  {
    title: "6. API Usage",
    content: (
      <p>
        If you use our API, you must comply with our API documentation and
        guidelines.
      </p>
    ),
  },
  {
    title: "7. Termination",
    content: (
      <p>
        We reserve the right to suspend or terminate your access if you violate
        these terms.
      </p>
    ),
  },
  {
    title: "8. Changes to Terms",
    content: (
      <p>
        OS Pins may update these Terms of Service at any time. Changes will be
        posted on this page.
      </p>
    ),
  },
  {
    title: "9. Limitation of Liability",
    content: (
      <p>
        OS Pins and its contributors are not liable for any damages or losses
        arising from your use of the platform. Use OS Pins at your own risk.
      </p>
    ),
  },
  {
    title: "10. Contact",
    content: (
      <p>For questions or concerns, please contact us via the Contact page.</p>
    ),
  },
];
export default function Policy() {
  return (
    <section className="wrap copy">
      <h1>Terms of service</h1>
      {sections.map((s) => (
        <div key={s.title}>
          <h2>{s.title}</h2>
          {s.content}
        </div>
      ))}
    </section>
  );
}
