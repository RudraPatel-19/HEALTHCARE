import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/legal/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Use — SmartHealth" },
      { name: "description", content: "Terms and conditions for using the SmartHealth platform." },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <>
      <h1 className="text-center">Terms of Use</h1>
      <p className="text-center text-muted-foreground mb-12">Last Updated: October 12, 2023</p>

      <h2>1. Acceptance of Terms</h2>
      <p>
        By accessing and using the SmartHealth platform ("the Service"), you agree to be bound by
        these Terms of Use. If you do not agree to these terms, you are prohibited from using the
        Service.
      </p>

      <h2>2. Medical Disclaimer</h2>
      <p>
        <strong>
          SmartHealth is not a substitute for professional medical advice, diagnosis, or treatment.
        </strong>
        The AI-driven predictions, alerts, and operational insights provided by the platform are
        designed to augment administrative and clinical decision-making, not replace human judgment.
        Always seek the advice of qualified health providers with any questions you may have
        regarding medical conditions.
      </p>

      <h2>3. User Responsibilities & Acceptable Use</h2>
      <p>As a user, you agree to:</p>
      <ul>
        <li>Provide accurate and complete information during registration.</li>
        <li>
          Maintain the confidentiality of your account credentials (OTP, passwords, and API keys).
        </li>
        <li>
          Access the system only through authorized roles granted to you by your District or Super
          Administrator.
        </li>
      </ul>
      <p>You are strictly prohibited from:</p>
      <ul>
        <li>Attempting to bypass role-based access controls (RBAC) or security validation.</li>
        <li>
          Uploading malicious files, exploiting API endpoints, or performing penetration testing
          without prior authorization.
        </li>
        <li>
          Extracting or exporting patient data outside of the platform's authorized reporting
          functions.
        </li>
      </ul>

      <h2>4. Service Availability</h2>
      <p>
        We strive to ensure 99.9% uptime. However, the Service is provided on an "AS IS" and "AS
        AVAILABLE" basis. We reserve the right to temporarily suspend the Service for maintenance or
        updates. We are not liable for any disruption to hospital operations caused by platform
        downtime.
      </p>

      <h2>5. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by applicable law, SmartHealth, its developers, and its
        affiliates shall not be liable for any indirect, incidental, special, consequential, or
        punitive damages, including loss of profits, data, or operational continuity, resulting from
        your use of the Service.
      </p>

      <h2>6. Termination</h2>
      <p>
        We reserve the right to suspend or terminate your access immediately, without prior notice
        or liability, for any reason, including without limitation if you breach the Terms.
      </p>

      <h2>7. Governing Law</h2>
      <p>
        These Terms shall be governed and construed in accordance with the laws of the jurisdiction
        in which SmartHealth is deployed, without regard to its conflict of law provisions.
      </p>

      <h2>8. Contact Us</h2>
      <p>
        For legal inquiries, please contact our legal compliance team at{" "}
        <strong>legal@smarthealth.example.com</strong>.
      </p>
    </>
  );
}
