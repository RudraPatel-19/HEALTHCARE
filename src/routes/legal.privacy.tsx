import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/legal/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — SmartHealth" },
      { name: "description", content: "Privacy policy and data protection guidelines." },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <>
      <h1 className="text-center">Privacy Policy</h1>
      <p className="text-center text-muted-foreground mb-12">Last Updated: October 12, 2023</p>

      <h2>1. Information We Collect</h2>
      <p>
        We collect information to provide better healthcare management services to our users. The
        types of information we collect include:
      </p>
      <ul>
        <li>
          <strong>Personal Information:</strong> Name, email address, phone number, and professional
          credentials when you register for an account.
        </li>
        <li>
          <strong>Health Data:</strong> Patient demographics, disease records, test results, and
          resource allocations processed through the platform.{" "}
          <em>Note: All Protected Health Information (PHI) is encrypted at rest and in transit.</em>
        </li>
        <li>
          <strong>Usage & Device Data:</strong> IP addresses, browser types, timestamps, and
          interaction data used for system auditing, performance monitoring, and security logging.
        </li>
      </ul>

      <h2>2. How We Use Information</h2>
      <p>We use the collected data for the following purposes:</p>
      <ul>
        <li>To provide, maintain, and improve the SmartHealth platform.</li>
        <li>To enforce Role-Based Access Control (RBAC) and authenticate users.</li>
        <li>
          To power AI modules (e.g., disease outbreak prediction, inventory forecasting) using
          anonymized and aggregated datasets.
        </li>
        <li>To comply with legal obligations and respond to lawful requests from authorities.</li>
      </ul>

      <h2>3. Data Sharing & Third-Party Integrations</h2>
      <p>
        We do not sell your personal data. We may share data with authorized third-party
        integrations (e.g., ABDM, NHM, e-Sanjeevani) only when explicitly configured by a District
        Administrator through the Integrations Hub.
      </p>

      <h2>4. Data Security</h2>
      <p>We implement robust, industry-standard security measures including:</p>
      <ul>
        <li>End-to-end HTTPS encryption.</li>
        <li>Database row-level security (RLS) via Supabase.</li>
        <li>JSON Web Token (JWT) stateless authentication.</li>
        <li>Automated vulnerability scanning and compliance with OWASP Top 10.</li>
      </ul>

      <h2>5. Data Retention & Deletion</h2>
      <p>
        We retain personal and health data only for as long as necessary to fulfill the purposes
        outlined in this policy or to comply with statutory healthcare retention laws. Users have
        the right to request data deletion, subject to overriding medical compliance regulations, by
        contacting their administrative officer.
      </p>

      <h2>6. Cookies & Tracking Technologies</h2>
      <p>
        We use essential cookies and browser storage (such as IndexedDB for offline support)
        exclusively to maintain user sessions and cache data for PWA functionality. We do not use
        third-party advertising trackers.
      </p>

      <h2>7. Your Rights (GDPR / HIPAA)</h2>
      <p>
        Depending on your jurisdiction, you may have the right to access, rectify, port, or erase
        your personal data. To exercise these rights, submit a Data Access Request (DAR) via the
        application settings or contact our Data Protection Officer.
      </p>

      <h2>8. Contact Us</h2>
      <p>
        If you have questions about this Privacy Policy, contact our Data Protection Officer at{" "}
        <strong>privacy@smarthealth.example.com</strong>.
      </p>
    </>
  );
}
