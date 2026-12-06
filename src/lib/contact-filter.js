// Basic filter: phone number, email ya link bio mein daalne se rokta hai
export function hasContactInfo(text) {
  if (!text) return false;
  const t = String(text);
  if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(t)) return true;
  if (/https?:\/\/|www\.|t\.me\/|wa\.me\//i.test(t)) return true;
  const compact = t.replace(/[\s().-]/g, "");
  return /(\+?91)?[6-9]\d{9}/.test(compact);
}