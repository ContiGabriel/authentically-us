import { brand } from '../theme/tokens';
import { Box } from '@mui/material';
import { useLayoutEffect, useRef } from 'react';

type ClinikoBookingFrameProps = {
  title: string;
  url: string;
};

export const ClinikoBookingFrame = ({ title, url }: ClinikoBookingFrameProps) => {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const embed = new URL(url);
  embed.searchParams.set('embedded', 'true');
  const origin = embed.origin;

  useLayoutEffect(() => {
    const frame = frameRef.current;

    if (!frame) return;

    const resize = (event: MessageEvent) => {
      if (
        event.source !== frame.contentWindow ||
        event.origin !== origin ||
        typeof event.data !== 'string'
      )
        return;
      const match = /^cliniko-bookings-resize:(\d+(?:\.\d+)?)$/.exec(event.data);
      if (!match) return;
      const height = Math.ceil(Number(match[1]));
      if (height > 0 && height <= 100_000) frame.style.height = `${height}px`;
    };

    window.addEventListener('message', resize);

    return () => {
      window.removeEventListener('message', resize);
      frame.style.removeProperty('height');
    };
  }, [origin, url]);

  return (
    <Box
      component="iframe"
      ref={frameRef}
      src={embed.href}
      sx={{
        background: brand.paper,
        border: 0,
        display: 'block',
        height: 'clamp(37rem, 83dvh, 64rem)',
        width: '100%',
      }}
      title={title}
    />
  );
};
