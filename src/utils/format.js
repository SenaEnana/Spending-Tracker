export const CATEGORIES = [
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Health',
  'Home',
  'Education',
  'Other',
];

export const cash = (value) =>
  `ETB ${Number(value || 0).toLocaleString('en-ET', { maximumFractionDigits: 2 })}`;

export const monthKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

export const monthLabel = (key) =>
  new Date(`${key}-02T12:00:00`).toLocaleDateString('en', {
    month: 'long',
    year: 'numeric',
  });