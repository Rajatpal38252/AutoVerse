import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#080B12] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Logo showTagline />
            <p className="mt-4 text-sm text-slate-600 dark:text-[#94A3B8] max-w-md leading-relaxed">
              AutoVerse is a smart automobile discovery and comparison platform engineered with the
              MERN stack. Explore vehicle specs, run side-by-side comparisons, and get transparent
              rule-based recommendations.
            </p>
            <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
              Pricing and technical specifications shown in demo data are illustrative INR figures
              and should be verified with official dealers before purchase.
            </p>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-[#F8FAFC] mb-3">
              Discover
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-[#94A3B8]">
              <li>
                <Link to="/explore" className="hover:text-[#2563EB] dark:hover:text-[#38BDF8]">
                  Explore Cars
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-[#2563EB] dark:hover:text-[#38BDF8]">
                  Compare Cars
                </Link>
              </li>
              <li>
                <Link to="/brands" className="hover:text-[#2563EB] dark:hover:text-[#38BDF8]">
                  Brands Directory
                </Link>
              </li>
              <li>
                <Link to="/recommend" className="hover:text-[#2563EB] dark:hover:text-[#38BDF8]">
                  Recommendation Quiz
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-[#F8FAFC] mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-[#94A3B8]">
              <li>
                <Link to="/about" className="hover:text-[#2563EB] dark:hover:text-[#38BDF8]">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#2563EB] dark:hover:text-[#38BDF8]">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#2563EB] dark:hover:text-[#38BDF8]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#2563EB] dark:hover:text-[#38BDF8]">
                  My Garage
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-[#94A3B8]">
          <p>© {year} AutoVerse. Built for Full Stack Development Training Evaluation.</p>
          <p>
            Sample automotive imagery attributed to{' '}
            <a
              href="https://unsplash.com"
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-[#38BDF8]"
            >
              Unsplash
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
