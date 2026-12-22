import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { authAPI, favouriteAPI, TOKEN_KEY } from '../services/api';
import { getApiErrorMessage } from '../utils/formatters';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favouriteIds, setFavouriteIds] = useState(new Set());

  const loadFavourites = useCallback(async () => {
    try {
      const { data } = await favouriteAPI.list();
      const ids = new Set((data.data?.favourites || []).map((f) => f.vehicleId?._id || f.vehicleId));
      setFavouriteIds(ids);
    } catch {
      setFavouriteIds(new Set());
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setUser(null);
      setFavouriteIds(new Set());
      setLoading(false);
      return;
    }
    try {
      const { data } = await authAPI.me();
      setUser(data.data.user);
      await loadFavourites();
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setFavouriteIds(new Set());
    } finally {
      setLoading(false);
    }
  }, [loadFavourites]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    const { user: loggedInUser, token } = data.data;
    localStorage.setItem(TOKEN_KEY, token);
    setUser(loggedInUser);
    await loadFavourites();
    return loggedInUser;
  };

  const register = async (payload) => {
    const { data } = await authAPI.register(payload);
    const { user: newUser, token } = data.data;
    localStorage.setItem(TOKEN_KEY, token);
    setUser(newUser);
    setFavouriteIds(new Set());
    return newUser;
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // Ignore network errors on logout
    }
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setFavouriteIds(new Set());
    toast.success('Signed out successfully');
  };

  const toggleFavourite = async (vehicleId) => {
    if (!user) {
      toast.error('Please sign in to save vehicles to My Garage.');
      return false;
    }
    const isFav = favouriteIds.has(vehicleId);
    try {
      if (isFav) {
        await favouriteAPI.remove(vehicleId);
        setFavouriteIds((prev) => {
          const next = new Set(prev);
          next.delete(vehicleId);
          return next;
        });
        toast.success('Removed from My Garage');
      } else {
        await favouriteAPI.add(vehicleId);
        setFavouriteIds((prev) => new Set(prev).add(vehicleId));
        toast.success('Saved to My Garage');
      }
      return true;
    } catch (err) {
      toast.error(getApiErrorMessage(err));
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        favouriteIds,
        toggleFavourite,
        login,
        register,
        logout,
        refreshUser,
        loadFavourites,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
