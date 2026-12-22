import { Code2, Database, Layers, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <Logo size="lg" showTagline />
        <h1 className="font-heading text-3xl sm:text-4xl font-bold mt-6">About AutoVerse</h1>
        <p className="text-base text-slate-600 dark:text-[#94A3B8] mt-3 leading-relaxed max-w-3xl">
          AutoVerse is a full-stack automobile discovery and comparison platform developed for Full
          Stack Development (FSD) Training evaluation. It replaces cluttered brochure browsing with
          structured specifications, normalized side-by-side comparisons, and a transparent
          rule-based vehicle recommendation workflow.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
        {[
          {
            icon: Layers,
            title: 'MERN Architecture',
            desc: 'Built cleanly with React + Vite + Tailwind on the client, Express.js + Node.js REST APIs on the server, and MongoDB Atlas via Mongoose ODM.',
          },
          {
            icon: Database,
            title: 'Persistent Data & Seeding',
            desc: 'Covers users, brands, vehicles, reviews, favourites, comparisons, and contact messages with proper schema validation, references, and unique indexes.',
          },
          {
            icon: ShieldCheck,
            title: 'Defense-in-Depth Security',
            desc: 'Enforces bcrypt password hashing, JWT authentication, backend RBAC, input validation, operator sanitization, Helmet headers, rate limiting, and restricted CORS.',
          },
          {
            icon: Code2,
            title: 'Transparent Engineering',
            desc: 'No misleading AI claims or arbitrary car-winner scores. Seed data is marked illustrative, and recommendation logic uses documented deterministic rules.',
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="surface-card p-6">
            <Icon className="h-6 w-6 text-[#2563EB] dark:text-[#38BDF8] mb-3" />
            <h2 className="font-heading text-lg font-bold">{title}</h2>
            <p className="text-sm text-slate-600 dark:text-[#94A3B8] mt-1.5 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <div className="surface-card p-6 sm:p-8">
        <h2 className="font-heading text-xl font-bold mb-3">Image Attribution & Data Notice</h2>
        <p className="text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
          Illustrative automotive photography referenced in the seed catalog is sourced from{' '}
          <a
            href="https://unsplash.com"
            target="_blank"
            rel="noreferrer"
            className="text-[#2563EB] dark:text-[#38BDF8] underline"
          >
            Unsplash
          </a>{' '}
          under the Unsplash License. All INR ex-showroom prices and technical specification figures
          are illustrative sample values for educational demonstration and should be independently
          verified with official manufacturers or dealerships.
        </p>
      </div>
    </div>
  );
}
