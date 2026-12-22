import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { favouriteAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import VehicleCard from '../components/VehicleCard';
import { PageLoader } from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

export default function GaragePage() {
  const { favouriteIds } = useAuth();
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    favouriteAPI
      .list()
      .then((res) => setFavourites(res.data.data?.favourites || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [favouriteIds]);

  if (loading) return <PageLoader label="Loading My Garage..." />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold">My Garage</h1>
        <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
          Vehicles saved to your personal shortlist ({favourites.length}).
        </p>
      </div>

      {favourites.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your garage is empty"
          description="Tap the heart icon on any vehicle card to build your personal shortlist."
          action={
            <Link to="/explore" className="btn-primary">
              Browse Vehicles
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {favourites.map((fav) => (
            <VehicleCard key={fav._id} vehicle={fav.vehicleId} />
          ))}
        </div>
      )}
    </div>
  );
}
