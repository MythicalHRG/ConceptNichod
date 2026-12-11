import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | ConceptNichod",
  description: "How ConceptNichod collects, uses, stores, and protects personal data.",
};

const contactEmail = process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL?.trim() || process.env.PLATFORM_OWNER_EMAIL?.trim();

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-4xl space-y-8 px-4 py-10 text-foreground sm:px-6">
      <header className="flex items-center justify-between gap-4">
        <Link href="/" className="font-semibold hover:underline">ConceptNichod</Link>
        <nav className="flex gap-4 text-sm text-muted-foreground">
          <Link href="/terms" className="hover:text-foreground underline">Terms</Link>
          <Link href="/" className="hover:text-foreground underline">Home</Link>
        </nav>
      </header>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold font-headline">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground">Effective date: 11 December 2026</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          This policy explains how ConceptNichod handles information when you use its learning, AI, community, account, and manual UPI donation features.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">1. Information we collect</h2>
        <p>Depending on the features you use, ConceptNichod may process:</p>
        <ul className="list-disc space-y-2 pl-6 text-sm leading-relaxed">
          <li><strong>Account and profile data:</strong> email address, username, full name, date of birth, gender, class level, exam focus, city, future college or goal, social handles, and bio.</li>
          <li><strong>Learning data:</strong> topics, summaries, questions, written answers, spoken-answer transcripts, practice progress, mistake notes, AI-generated feedback, and learning analytics.</li>
          <li><strong>Security and usage data:</strong> IP address, session and authentication records, rate-limit events, device/browser request information, and operational logs.</li>
          <li><strong>Donation data:</strong> donor name or anonymous choice, message, claimed amount, 12-digit UTR, payment-app transaction ID, submitted recipient details, and the bank-reference/VPA/verified amount entered during manual reconciliation.</li>
          <li><strong>Preference data:</strong> selected theme, music-button position, and optional advertising-consent choice stored in your browser.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">2. Why we use information</h2>
        <p className="text-sm leading-relaxed">Information is used to create and secure accounts; provide study tools, AI summaries, question generation, speech, evaluation, and analytics; operate community features; prevent abuse; troubleshoot and improve the service; verify donations; maintain records; and respond to privacy or support requests. We do not treat an unverified donation submission as a verified contribution or publish it in the Hall of Patrons.</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">3. AI and service providers</h2>
        <p className="text-sm leading-relaxed">When a feature requires it, relevant prompts, topic content, answers, or text submitted for speech may be processed by service providers such as OpenRouter, Sarvam AI, and email-delivery providers. Hosting, database, file-upload, and deployment services may include Vercel, MongoDB Atlas, and UploadThing. Optional Google AdSense is loaded only after an explicit advertising choice on eligible public pages. These providers process information under their own terms and privacy practices. Do not submit passwords, payment credentials, or information you do not want processed by the selected feature providers.</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">4. Cookies, local storage, and advertising</h2>
        <p className="text-sm leading-relaxed">The service uses an essential signed session cookie to keep you logged in and may use browser local storage for preferences such as theme, music-button position, and your optional advertising choice. Optional AdSense is not loaded before you accept, is not loaded for signed-in users, and is excluded from dashboard, exam, practice, and admin routes. Rejecting optional ads does not disable core learning features. You can withdraw an earlier advertising choice by clearing the site’s local-storage entry named <code>cn_ads_consent_v1</code>.</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">5. Children and parental consent in India</h2>
        <p className="text-sm leading-relaxed">For this policy, a child is a person under 18 years of age. ConceptNichod’s policy is not to process a child’s personal data unless verifiable consent from a parent or lawful guardian has been obtained and the applicable safeguards are in place. We do not intend to conduct behavioural monitoring or targeted advertising directed at children. A parent or guardian who believes a child’s data has been submitted without the required consent should contact the privacy contact below and request review or erasure. This notice describes the platform’s policy and does not itself constitute a technical parental-verification workflow.</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">6. Donations and payment references</h2>
        <p className="text-sm leading-relaxed">Donations use a manual UPI process. ConceptNichod does not represent that it uses Razorpay or Stripe for this workflow. You pay through your chosen UPI application and submit the UTR and transaction ID for owner review. The owner checks the bank record, credited recipient VPA, and actual amount before verification. Never send your UPI PIN, OTP, card number, or banking password to ConceptNichod. Unverified records remain pending and are not shown as verified public patrons.</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">7. Retention, security, and sharing</h2>
        <p className="text-sm leading-relaxed">We retain information for as long as needed to provide the service, maintain account and security records, resolve disputes, verify donations, and meet applicable legal obligations. Access controls, signed sessions, database safeguards, and transport security are used to protect information; no online service can guarantee absolute security. We do not sell personal data. Information may be disclosed to the service providers described above, when required by law, or to protect users and the service.</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">8. Your choices and requests</h2>
        <p className="text-sm leading-relaxed">You may request access to, correction of, or erasure of personal data, withdraw consent where processing relies on consent, and raise a grievance. Some records may need to be retained for security, legal, or donation-reconciliation purposes. Contact the privacy contact below and identify the account or record involved; do not include passwords or OTPs.</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">9. Contact</h2>
        {contactEmail ? (
          <p className="text-sm">Privacy contact: <a className="underline" href={`mailto:${contactEmail}`}>{contactEmail}</a></p>
        ) : (
          <p className="text-sm">Privacy contact: contact the repository owner through <a className="underline" href="https://github.com/MythicalHRG/ConceptNichod">the ConceptNichod GitHub repository</a>. Configure NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL before public launch.</p>
        )}
        <p className="text-xs text-muted-foreground">This policy should be reviewed by qualified Indian privacy counsel before public launch and updated when the actual data flows or service providers change.</p>
      </section>

      <footer className="border-t pt-5 text-sm text-muted-foreground">
        <Link href="/terms" className="underline">Terms of Service</Link>
        <span className="mx-2">·</span>
        <Link href="/" className="underline">Home</Link>
      </footer>
    </main>
  );
}
