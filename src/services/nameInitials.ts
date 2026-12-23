export const nameInitials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  const first = Array.from(parts[0])[0] ?? '';
  const last = parts.length > 1 ? Array.from(parts.at(-1) ?? '')[0] : '';
  return (first + last).toUpperCase();
};
