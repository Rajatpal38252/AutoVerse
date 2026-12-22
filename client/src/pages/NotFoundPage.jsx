import { Link } from 'react-router-dom';
import { ArrowLeft, CarFront } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <div className="h-16 w-16 rounded-2xl bg-[#2563EB]/10 text-[#2563EB] dark:text-[#38BDF8] flex items-center justify-center mb-5">
        <CarFront className="h-9 w-9" />
      </div>
      <p className="font-heading text-6xl font-bold text-[#2563EB] dark:text-[#38BDF8]">404</p>
      <h1 className="font-heading text-2xl sm:text-3xl font-bold mt-2">Route Not Found</h1>
      <p className="text-sm text-slate-500 dark:text-[#94A3B8] max-w-md mt-2">
        Looks like this road ends here. Return to the homepage or explore our vehicle catalog.
      </p>
      <div className="mt-6 flex flex-wrap gap-3 justify-center">
        <Link to="/" className="btn-primary">
          <ArrowLeft className="h-4 w-4" /> Back Home
        </Link>
        <Link to="/explore" className="btn-secondary">
          Explore Cars
        </Link>
      </div>
    </div>
  );
}
