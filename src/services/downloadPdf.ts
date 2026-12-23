export const downloadPdf = async (address: string, filename: string) => {
  const response = await fetch(address);
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(
      typeof error?.error === 'string'
        ? error.error
        : 'The report could not be downloaded. Please try again.',
    );
  }
  if (!response.headers.get('content-type')?.startsWith('application/pdf'))
    throw new Error('The report could not be downloaded. Please sign in and try again.');
  const url = URL.createObjectURL(await response.blob());
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};
