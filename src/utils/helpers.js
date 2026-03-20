// Date and price utilities
export const formatCurrency = (amount, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
  });
};

export const formatTime = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

export const formatDuration = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
};

export const getTripDuration = (departureDate, returnDate) => {
  if (!departureDate || !returnDate) return 0;
  const diff = new Date(returnDate) - new Date(departureDate);
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const isLongTrip = (departureDate, returnDate) =>
  getTripDuration(departureDate, returnDate) > 1;

export const generateId = () =>
  Math.random().toString(36).substring(2, 15);

export const getStarRating = (rating) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return { full, half, empty: 5 - full - (half ? 1 : 0) };
};

export const getTodayString = () => {
  const d = new Date();
  return d.toISOString().split('T')[0];
};

export const addDays = (dateStr, days) => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};
