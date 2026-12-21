export const readInput = async (req, limit = 4096) => {
  let raw = '';
  for await (const part of req) {
    raw += part;
    if (raw.length > limit) return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};
