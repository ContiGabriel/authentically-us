export const readInput = async req => {
  let raw = '';
  for await (const part of req) {
    raw += part;
    if (raw.length > 4096) return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};
