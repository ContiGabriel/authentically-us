export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export const request = async <T>(
  url: string,
  {
    body,
    fallback = 'Please try again.',
    signal,
  }: {
    body?: object;
    fallback?: string;
    signal?: AbortSignal;
  } = {},
): Promise<T> => {
  const response = await fetch(
    url,
    body
      ? {
          body: JSON.stringify(body),
          headers: { 'Content-Type': 'application/json' },
          method: 'POST',
          signal,
        }
      : { signal },
  );
  const data = await response.json().catch(error => {
    if (response.ok || signal?.aborted) throw error;
    return null;
  });
  if (!response.ok)
    throw new ApiError(typeof data?.error === 'string' ? data.error : fallback, response.status);
  return data as T;
};
