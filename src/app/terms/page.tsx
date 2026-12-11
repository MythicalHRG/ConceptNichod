import Link from "next/link";

export const metadata = {
  title: "Terms of Service | ConceptNichod",
  description: "Terms governing use of ConceptNichod.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto min-h-screen max-w-4xl space-y-8 px-4 py-10 text-foreground sm:px-6">
      <header className="flex items-center justify-between gap-4">
        <Link href="/" className="font-semibold hover:underline">ConceptNichod</Link>
        <nav className="flex gap-4 text-sm text-muted-foreground">
          <Link href="/privacy" className="hover:text-foreground underline">Privacy</Link>
          <Link href="/" className="hover:text-foreground underline">Home</Link>
        </nav>
      </header>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold font-headline">Terms of Service</h1>
        <p className="text-sm text-muted-foreground">Effective date: 11 December 2026</p>
      </div>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">1. Acceptance and eligibility</h2>
        <p className="text-sm leading-relaxed">By accessing ConceptNichod, you agree to these terms and the <Link href="/privacy" className="underline">Privacy Policy</Link>. If you are under 18, use of the service requires verifiable consent from a parent or lawful guardian before your personal data is processed. A parent or guardian should supervise a child’s use of the platform.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">2. Accounts and security</h2>
        <p className="text-sm leading-relaxed">Provide accurate registration details, keep your credentials confidential, and notify the platform owner if you suspect unauthorized access. You are responsible for activity performed through your account, subject to applicable law. Do not share passwords, OTPs, UPI PINs, or other authentication secrets.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">3. Educational and AI features</h2>
        <p className="text-sm leading-relaxed">ConceptNichod provides study materials, AI-generated explanations, questions, speech, practice evaluation, and analytics for educational support. AI output can be incomplete, inaccurate, or unsuitable for a particular examination. Verify important facts and solutions against authoritative learning materials. The service does not guarantee grades, examination results, admission, or other outcomes.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">4. Acceptable use and academic integrity</h2>
        <p className="text-sm leading-relaxed">Do not use the service to harass others, upload malicious or unlawful material, bypass security controls, scrape or overload endpoints, impersonate another person, or interfere with other users’ accounts or content. Do not attempt to evade timed-practice safeguards or manipulate evaluation systems. The platform may restrict access where necessary to protect users, data, or service availability.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">5. User content</h2>
        <p className="text-sm leading-relaxed">You retain rights you hold in content you submit. You grant ConceptNichod permission to process that content as needed to operate the features you request, protect the service, and provide learning feedback. Do not submit content that infringes another person’s rights or that you are not authorized to share.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">6. Voluntary donations and manual UPI verification</h2>
        <p className="text-sm leading-relaxed">Donations are voluntary support and are not a purchase of educational results or a guarantee of any service level. Payments are made directly through your UPI application to the official recipient details displayed on the donation page. You must submit accurate UTR and transaction references. A submission is pending until the platform owner checks the bank statement, credited VPA, and amount. Only verified donations may be included in the Hall of Patrons. Do not share your UPI PIN, bank password, card details, or OTP. Contact the owner promptly if you submitted an incorrect reference or suspect a mistaken payment; refunds and reversals depend on the actual bank/UPI transaction and applicable law.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">7. Third-party services</h2>
        <p className="text-sm leading-relaxed">The platform relies on hosting, database, file-upload, AI, email, and optional advertising providers. Their services may be governed by separate terms and privacy policies. Optional advertising is subject to your consent and is not loaded for signed-in users or dashboard, exam, practice, and admin routes.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">8. Availability and disclaimers</h2>
        <p className="text-sm leading-relaxed">The service is provided on an evolving, as-available basis. Features may be changed, suspended, or discontinued for maintenance, security, legal, or operational reasons. To the extent permitted by law, ConceptNichod disclaims implied warranties; nothing in these terms excludes rights or remedies that cannot lawfully be excluded.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">9. Governing law and contact</h2>
        <p className="text-sm leading-relaxed">These terms are governed by the laws of India, subject to mandatory consumer and data-protection rights. For questions, privacy requests, or donation reconciliation, use the contact route in the <Link href="/privacy" className="underline">Privacy Policy</Link>.</p>
      </section>
      <footer className="border-t pt-5 text-sm text-muted-foreground">
        <Link href="/privacy" className="underline">Privacy Policy</Link>
        <span className="mx-2">·</span>
        <Link href="/" className="underline">Home</Link>
      </footer>
    </main>
  );
}
