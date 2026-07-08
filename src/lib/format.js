export function formatPaise(paise) {
  return `₹${Math.round(paise / 100)}`;
}
