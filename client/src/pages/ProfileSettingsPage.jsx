import { useState } from 'react';
import toast from 'react-hot-toast';
import { Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { userAPI } from '../services/api';
import { BODY_TYPES, FUEL_TYPES, getApiErrorMessage } from '../utils/formatters';

export default function ProfileSettingsPage() {
  const { user, setUser } = useAuth();
  const { theme, setTheme } = useTheme();

  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [budgetMax, setBudgetMax] = useState(user?.preferences?.budgetMax || 3500000);
  const [preferredFuelTypes, setPreferredFuelTypes] = useState(
    user?.preferences?.preferredFuelTypes || []
  );
  const [preferredBodyTypes, setPreferredBodyTypes] = useState(
    user?.preferences?.preferredBodyTypes || []
  );
  const [saving, setSaving] = useState(false);

  const toggleItem = (list, setter, item) => {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile({
        name,
        avatar,
        preferences: {
          theme,
          budgetMax: Number(budgetMax),
          preferredFuelTypes,
          preferredBodyTypes,
        },
      });
      setUser(data.data.user);
      toast.success('Profile preferences saved.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold">Profile Settings</h1>
        <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
          Update your account details and vehicle discovery preferences.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="surface-card p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="p-name" className="block text-xs font-medium mb-1.5">
              Full Name
            </label>
            <input
              id="p-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">Email Address (Read-only)</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="input-field opacity-60 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="p-avatar" className="block text-xs font-medium mb-1.5">
              Avatar Image URL (Optional)
            </label>
            <input
              id="p-avatar"
              type="url"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://..."
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="p-theme" className="block text-xs font-medium mb-1.5">
              Appearance Theme
            </label>
            <select
              id="p-theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="input-field"
            >
              <option value="dark">Dark Mode</option>
              <option value="light">Light Mode</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="p-budget" className="block text-xs font-medium mb-1.5">
            Target Maximum Budget: ₹{(Number(budgetMax) / 100000).toFixed(1)} Lakh
          </label>
          <input
            id="p-budget"
            type="range"
            min="800000"
            max="20000000"
            step="100000"
            value={budgetMax}
            onChange={(e) => setBudgetMax(e.target.value)}
            className="w-full accent-[#2563EB]"
          />
        </div>

        <div>
          <p className="text-xs font-medium mb-2">Preferred Fuel Types</p>
          <div className="flex flex-wrap gap-2">
            {FUEL_TYPES.map((fuel) => {
              const active = preferredFuelTypes.includes(fuel);
              return (
                <button
                  key={fuel}
                  type="button"
                  onClick={() => toggleItem(preferredFuelTypes, setPreferredFuelTypes, fuel)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-[#94A3B8]'
                  }`}
                >
                  {fuel}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium mb-2">Preferred Body Types</p>
          <div className="flex flex-wrap gap-2">
            {BODY_TYPES.map((type) => {
              const active = preferredBodyTypes.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => toggleItem(preferredBodyTypes, setPreferredBodyTypes, type)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-[#94A3B8]'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
}
