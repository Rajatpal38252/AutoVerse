export function formatINR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'N/A';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function formatLakhs(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'N/A';
  }
  const num = Number(amount);
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2)} Cr`;
  }
  return `₹${(num / 100000).toFixed(2)} Lakh`;
}

export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString));
}

export function formatSpec(value, unit = '') {
  if (value === null || value === undefined || value === '') return 'N/A';
  return unit ? `${value} ${unit}` : String(value);
}

export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err) return fallback;
  if (err.response?.data?.errors?.length) {
    return err.response.data.errors.map((e) => e.message).join('. ');
  }
  return err.response?.data?.message || err.message || fallback;
}

export const BODY_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Sports', 'Coupe', 'MUV', 'Crossover'];
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'];
export const TRANSMISSIONS = ['Manual', 'Automatic', 'DCT', 'CVT', 'AMT', 'Single-Speed'];
