import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const CompareContext = createContext(null);
const STORAGE_KEY = 'autoverse_compare_vehicles';

export function CompareProvider({ children }) {
  const [selectedVehicles, setSelectedVehicles] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedVehicles));
  }, [selectedVehicles]);

  const isSelected = (vehicleId) => selectedVehicles.some((v) => v._id === vehicleId);

  const addVehicle = (vehicle) => {
    if (!vehicle?._id) return;
    if (isSelected(vehicle._id)) {
      toast('Already added to comparison');
      return;
    }
    if (selectedVehicles.length >= 3) {
      toast.error('You can compare up to 3 vehicles at once. Remove one first.');
      return;
    }
    setSelectedVehicles((prev) => [...prev, vehicle]);
    toast.success(`${vehicle.model} added to compare (${selectedVehicles.length + 1}/3)`);
  };

  const removeVehicle = (vehicleId) => {
    setSelectedVehicles((prev) => prev.filter((v) => v._id !== vehicleId));
  };

  const toggleVehicle = (vehicle) => {
    if (isSelected(vehicle._id)) {
      removeVehicle(vehicle._id);
      toast(`${vehicle.model} removed from comparison`);
    } else {
      addVehicle(vehicle);
    }
  };

  const replaceAll = (vehicles) => {
    setSelectedVehicles(vehicles.slice(0, 3));
  };

  const clearComparison = () => {
    setSelectedVehicles([]);
  };

  return (
    <CompareContext.Provider
      value={{
        selectedVehicles,
        isSelected,
        addVehicle,
        removeVehicle,
        toggleVehicle,
        replaceAll,
        clearComparison,
        count: selectedVehicles.length,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
