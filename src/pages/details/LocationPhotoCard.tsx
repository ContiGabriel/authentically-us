import { DetailCard } from '../../theme/contentStyles';
import Box from '@mui/material/Box';
import type { ReactNode } from 'react';

export const LocationPhotoCard = ({
  alt,
  children,
  height,
  src,
  title,
  width,
}: {
  alt: string;
  children: ReactNode;
  height: number;
  src: string;
  title: string;
  width: number;
}) => (
  <DetailCard component="section" sx={{ overflow: 'hidden', p: 0 }}>
    <Box
      alt={alt}
      component="img"
      height={height}
      loading="lazy"
      src={src}
      sx={{ display: 'block', height: 'auto', width: '100%' }}
      width={width}
    />
    <Box sx={{ p: { sm: 3, xs: 2 } }}>
      <h3>{title}</h3>
      <p>{children}</p>
    </Box>
  </DetailCard>
);
