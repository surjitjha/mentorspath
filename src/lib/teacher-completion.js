export function computeTeacherCompletion({ profile, phone, subjectCount, mediumCount, validRates }) {
  const checks = [
    { key: "headline", label: "Headline (min 10 chars)", done: Boolean(profile?.headline && profile.headline.length >= 10) },
    { key: "bio", label: "Introduction / Bio (min 100 chars)", done: Boolean(profile?.bio && profile.bio.length >= 100) },
    { key: "qualification", label: "Highest qualification", done: Boolean(profile?.qualification) },
    { key: "city", label: "City & locality", done: Boolean(profile?.city && (profile?.locality || profile?.preferredLocations?.length > 0)) },
    { key: "classes", label: "Classes / academic levels", done: Boolean(profile?.classes?.length > 0) },
    { key: "subjects", label: "Subjects & hourly fees (min ₹50)", done: subjectCount > 0 && validRates },
    { key: "mediums", label: "Teaching language(s)", done: mediumCount > 0 },
    { key: "phone", label: "Private mobile number", done: Boolean(phone) },
    { key: "availability", label: "Availability", done: Boolean(profile?.availability) },
  ];

  const completed = checks.filter((c) => c.done).length;
  const percent = Math.round((completed / checks.length) * 100);
  const missing = checks.filter((c) => !c.done).map((c) => c.label);

  return { percent, completed, total: checks.length, checks, missing };
}
