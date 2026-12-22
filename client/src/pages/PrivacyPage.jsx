export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-heading text-3xl sm:text-4xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-xs text-slate-500 dark:text-[#94A3B8] mb-8">
        Last updated: December 2026 • AutoVerse Academic MERN Application
      </p>

      <div className="surface-card p-6 sm:p-8 space-y-6 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <section>
          <h2 className="font-heading text-lg font-semibold text-slate-900 dark:text-[#F8FAFC] mb-2">
            1. Data We Collect
          </h2>
          <p>
            When you register for AutoVerse, we collect your name, email address, and a securely
            hashed password (using bcrypt with salt rounds). We also store data you explicitly
            create: favourite vehicles, saved comparison histories, vehicle reviews, profile
            preferences, and contact form submissions.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-slate-900 dark:text-[#F8FAFC] mb-2">
            2. How We Use Information
          </h2>
          <p>
            Account information is used solely to authenticate requests, personalize your user
            dashboard, enforce role-based access controls, and persist your saved garage and
            comparisons in MongoDB. We do not sell or share personal data with third parties.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-slate-900 dark:text-[#F8FAFC] mb-2">
            3. Security Safeguards
          </h2>
          <p>
            Passwords are never stored or returned in plain text. Protected routes verify signed
            JSON Web Tokens on every request. Backend APIs apply Helmet security headers, rate
            limiting, input validation, and NoSQL operator sanitization.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-slate-900 dark:text-[#F8FAFC] mb-2">
            4. Local Browser Storage
          </h2>
          <p>
            The client stores your selected dark/light theme, active comparison tray (up to 3
            vehicles), and authentication session token to maintain continuity between visits. You
            can clear these at any time by signing out or clearing browser storage.
          </p>
        </section>
      </div>
    </div>
  );
}
