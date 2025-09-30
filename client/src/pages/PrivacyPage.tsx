import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <Link href="/">
          <Button variant="ghost" size="sm" className="mb-6" data-testid="button-back">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="prose prose-invert max-w-none">
          <h1>Privacy Policy for Chatty</h1>
          <p className="text-muted-foreground">Last Updated: 30 September 2025</p>

          <p>Chatty ("we," "us," or "our") is a UK-based encrypted messaging web application with a beta "see once" message feature (the "Service"). This Privacy Policy explains how we collect, use, disclose, and protect your personal data in compliance with the UK General Data Protection Regulation (UK GDPR), the Data Protection Act 2018, and other applicable laws as of 2025.</p>

          <h2>1. Information We Collect</h2>
          <p>We collect the following types of personal data:</p>
          <ul>
            <li><strong>Account Information</strong>: Username, email address, and a hashed version of your password when you sign up.</li>
            <li><strong>Messages</strong>: Messages are end-to-end encrypted, meaning only the sender and recipient can access the content. We collect minimal metadata (e.g., sender, recipient, timestamps) to deliver messages.</li>
            <li><strong>Beta "See Once" Messages</strong>: The beta "see once" feature is designed to delete messages after viewing. Minimal metadata is collected to facilitate this feature.</li>
            <li><strong>Usage Data</strong>: Anonymized data about Service usage, such as IP addresses, device type, browser information, and usage patterns.</li>
            <li><strong>Cookies</strong>: Cookies are used to enhance your experience (e.g., maintaining login sessions). You can manage cookie preferences via your browser settings.</li>
          </ul>

          <h2>2. Lawful Basis for Processing</h2>
          <p>We process personal data under the following lawful bases under UK GDPR:</p>
          <ul>
            <li><strong>Contract</strong>: To provide the Service as per our Terms.</li>
            <li><strong>Legitimate Interests</strong>: To improve the Service, ensure security, and prevent fraud.</li>
            <li><strong>Consent</strong>: For optional features like cookies or analytics.</li>
            <li><strong>Legal Obligation</strong>: To comply with UK laws or regulatory requirements.</li>
          </ul>

          <h2>3. How We Use Your Information</h2>
          <p>We use your personal data to:</p>
          <ul>
            <li>Deliver and maintain the Service, including message delivery and the "see once" feature.</li>
            <li>Improve the Service through anonymized analytics.</li>
            <li>Provide customer support and respond to inquiries.</li>
            <li>Detect and prevent fraudulent or unlawful activity.</li>
          </ul>

          <h2>4. Data Sharing</h2>
          <p>We do not sell your personal data. We may share it:</p>
          <ul>
            <li>With your consent.</li>
            <li>To comply with legal obligations, such as responding to a court order or regulatory request.</li>
            <li>With service providers (e.g., hosting providers) acting as data processors, bound by UK GDPR-compliant contracts.</li>
          </ul>
          <p>All data shared with third parties is subject to strict confidentiality and security obligations.</p>

          <h2>5. Data Security</h2>
          <ul>
            <li><strong>Encryption</strong>: Messages are encrypted end-to-end using industry-standard protocols, ensuring only the intended recipient can access them.</li>
            <li><strong>Beta Feature</strong>: The "see once" feature is experimental and designed to prevent saving or forwarding, but external capture methods (e.g., screenshots) are outside our control.</li>
            <li><strong>Security Measures</strong>: We implement appropriate technical and organizational measures to protect your data, as required by UK GDPR, but no system is entirely secure.</li>
          </ul>

          <h2>6. Data Retention</h2>
          <ul>
            <li>Account information is retained until you delete your account, after which we delete it within 30 days, except where required by law.</li>
            <li>Message metadata is retained only as long as necessary to provide the Service.</li>
            <li>"See once" messages are designed to be deleted after viewing, but we cannot guarantee against external capture.</li>
          </ul>

          <h2>7. Your Rights</h2>
          <p>Under UK GDPR, you have the right to:</p>
          <ul>
            <li>Access your personal data.</li>
            <li>Correct inaccurate data.</li>
            <li>Request deletion of your data ("right to be forgotten").</li>
            <li>Restrict or object to processing.</li>
            <li>Request data portability.</li>
            <li>Withdraw consent (where applicable).</li>
          </ul>
          <p>To exercise these rights, contact us at <a href="mailto:vilmm64@gmail.com" className="text-primary hover:underline">vilmm64@gmail.com</a>. We will respond within one month, as required by UK GDPR.</p>

          <h2>8. Children's Privacy</h2>
          <p>Chatty is not intended for users under 13. For users under 16, parental consent is required, as per UK GDPR. If we learn we have collected data from a child under 13, we will delete it. Contact us if you believe this has occurred.</p>

          <h2>9. International Data Transfers</h2>
          <p>As a UK-based service, your data is primarily processed in the UK. If we transfer data outside the UK (e.g., to service providers), we ensure compliance with UK GDPR through appropriate safeguards, such as:</p>
          <ul>
            <li>UK International Data Transfer Agreements (IDTAs).</li>
            <li>Standard Contractual Clauses (SCCs) for transfers to countries without an adequacy decision (e.g., the US).</li>
            <li>Binding Corporate Rules (where applicable).</li>
          </ul>
          <p>We do not transfer data to jurisdictions where encryption is prohibited or restricted (see Section 10).</p>

          <h2>10. International Restrictions</h2>
          <p>Due to encryption and data protection regulations, the Service is restricted in certain jurisdictions, including but not limited to:</p>
          <ul>
            <li><strong>China</strong>: Encryption services must comply with the Cryptography Law, and unauthorised encryption is restricted.</li>
            <li><strong>Russia</strong>: Encryption software may require government approval under Federal Law No. 149-FZ.</li>
            <li><strong>Iran, North Korea, Syria</strong>: UK and international sanctions restrict access to encryption technologies.</li>
            <li><strong>Other Jurisdictions</strong>: Some countries impose restrictions on encrypted communications or require government access to data. You are responsible for ensuring compliance with local laws.</li>
          </ul>
          <p>If you are in a restricted jurisdiction, you must not use Chatty. We may block access from such jurisdictions to comply with international laws.</p>

          <h2>11. Changes to This Privacy Policy</h2>
          <p>We may update this Privacy Policy by posting the revised version on the Chatty website. Continued use of the Service after changes constitutes acceptance of the new Policy.</p>

          <h2>12. Contact Us</h2>
          <p>For questions or to exercise your data rights, contact us at <a href="mailto:vilmm64@gmail.com" className="text-primary hover:underline">vilmm64@gmail.com</a>.</p>

          <h2>13. Complaints</h2>
          <p>If you are dissatisfied with how we handle your data, you may lodge a complaint with the UK Information Commissioner's Office (ICO) at <a href="https://www.ico.org.uk" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">www.ico.org.uk</a> or by calling 0303 123 1113.</p>
        </div>
      </div>
    </div>
  );
}
