import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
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
          <h1>Terms and Conditions for Chatty</h1>
          <p className="text-muted-foreground">Last Updated: 30 September 2025</p>

          <p>Welcome to Chatty, a UK-based encrypted messaging web application with a beta "see once" message feature (the "Service"). By accessing or using Chatty, you agree to be bound by these Terms and Conditions ("Terms"). If you do not agree with these Terms, you must not use the Service.</p>

          <h2>1. Acceptance of Terms</h2>
          <p>By creating an account or using Chatty, you confirm that you are at least 13 years old and agree to these Terms. If you are under 16, you must have parental consent to use the Service, as required by the UK General Data Protection Regulation (UK GDPR). You are responsible for ensuring your use complies with applicable laws in your jurisdiction.</p>

          <h2>2. Description of Service</h2>
          <p>Chatty provides an encrypted messaging platform for sending and receiving text messages, including a beta "see once" feature designed to allow messages to be viewed only once by the recipient. The Service is provided "as is," and the beta "see once" feature may have limitations or errors due to its experimental nature.</p>

          <h2>3. User Responsibilities</h2>
          <ul>
            <li><strong>Account Security</strong>: You are responsible for maintaining the confidentiality of your account credentials and all activities under your account.</li>
            <li><strong>Lawful Use</strong>: You must use Chatty in compliance with UK laws (including UK GDPR and the Data Protection Act 2018) and the laws of your jurisdiction.</li>
            <li><strong>Prohibited Conduct</strong>: You must not:
              <ul>
                <li>Send illegal, harmful, or offensive content via Chatty.</li>
                <li>Attempt to bypass encryption or security measures.</li>
                <li>Use the Service to harass, spam, or harm others.</li>
                <li>Reverse engineer, decompile, or attempt to access the source code of Chatty.</li>
                <li>Use the Service in jurisdictions where encryption is restricted (see Section 11).</li>
              </ul>
            </li>
          </ul>

          <h2>4. Privacy and Data</h2>
          <p>Your use of Chatty is subject to our <Link href="/privacy"><a className="text-primary hover:underline">Privacy Policy</a></Link>, which details how we collect, use, and protect your personal data in compliance with UK GDPR. Messages are end-to-end encrypted, but the beta "see once" feature is experimental and may not guarantee the same level of security.</p>

          <h2>5. Intellectual Property</h2>
          <p>All content, trademarks, and intellectual property related to Chatty are owned by Chatty or its licensors. You may not copy, distribute, or modify any part of the Service without prior written consent.</p>

          <h2>6. Termination</h2>
          <p>We may suspend or terminate your account at our discretion, including for violations of these Terms or applicable laws. You may delete your account at any time through the Service.</p>

          <h2>7. Limitation of Liability</h2>
          <p>To the fullest extent permitted by UK law, Chatty and its affiliates will not be liable for any indirect, incidental, or consequential damages arising from your use of the Service. The Service is provided "as is," and we do not guarantee that it will be error-free or uninterrupted, particularly for the beta "see once" feature.</p>

          <h2>8. Indemnification</h2>
          <p>You agree to indemnify and hold harmless Chatty and its affiliates from any claims, losses, or damages arising from your use of the Service or breach of these Terms.</p>

          <h2>9. Modifications to Terms</h2>
          <p>We may update these Terms by posting the revised version on the Chatty website. Continued use of the Service after changes constitutes acceptance of the new Terms.</p>

          <h2>10. Governing Law</h2>
          <p>These Terms are governed by the laws of England and Wales. Any disputes will be subject to the exclusive jurisdiction of the courts of England and Wales, except where mandatory local laws apply in your jurisdiction.</p>

          <h2>11. International Restrictions</h2>
          <p>Due to the use of end-to-end encryption, the Service may be restricted or prohibited in certain jurisdictions where encryption is regulated or banned, including but not limited to:</p>
          <ul>
            <li><strong>China</strong>: Encryption services must comply with the Cryptography Law, and unauthorised encryption may be restricted.</li>
            <li><strong>Russia</strong>: Encryption software may require government approval under Federal Law No. 149-FZ.</li>
            <li><strong>Iran, North Korea, Syria</strong>: UK and international sanctions restrict access to encryption technologies.</li>
            <li><strong>Other Jurisdictions</strong>: Some countries impose restrictions on encrypted communications. You are responsible for ensuring compliance with local laws.</li>
          </ul>
          <p>If you are in a restricted jurisdiction, you must not use Chatty. We reserve the right to block access from such jurisdictions to comply with international laws.</p>

          <h2>12. Contact Us</h2>
          <p>For questions about these Terms, contact us at <a href="mailto:vilmm64@gmail.com" className="text-primary hover:underline">vilmm64@gmail.com</a>.</p>
        </div>
      </div>
    </div>
  );
}
