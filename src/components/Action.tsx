import { useBookingConfigQuery } from '../queries/bookingQueries';
import { routePaths } from '../routes/routePaths';
import { consultationLink } from '../site';
import { discoveryActionStyles } from '../theme/discoveryActionStyles';
import ArrowForward from '@mui/icons-material/ArrowForward';
import CalendarMonth from '@mui/icons-material/CalendarMonth';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { Link, useLinkProps } from '@tanstack/react-router';
import type { ReactNode } from 'react';

type ActionProps = { calendar?: boolean; children: ReactNode; href: string; outline?: boolean };

export const Action = ({ calendar = false, children, href, outline = false }: ActionProps) => {
  const {
    href: bookingHref,
    onClick: onBookingClick,
    onFocus: onBookingFocus,
    onMouseEnter: onBookingHover,
    onTouchStart: onBookingTouch,
  } = useLinkProps({ to: routePaths.discoveryCall });

  const config = useBookingConfigQuery();
  if (href === consultationLink && !config.data?.bookingEnabled) return null;
  const content = (
    <Box sx={{ alignItems: 'center', display: 'inline-flex', gap: 1 }}>
      {calendar && <CalendarMonth aria-hidden="true" />}
      {children}
      {!outline && <ArrowForward aria-hidden="true" sx={{ fontSize: '1.1em' }} />}
    </Box>
  );

  return href === consultationLink ? (
    <Button
      component="a"
      href={bookingHref}
      onClick={onBookingClick}
      onFocus={onBookingFocus}
      onMouseEnter={onBookingHover}
      onTouchStart={onBookingTouch}
      size="large"
      sx={{ ...(!outline && discoveryActionStyles), textTransform: 'none' }}
      variant={outline ? 'outlined' : 'contained'}
    >
      {content}
    </Button>
  ) : href.startsWith('/') && !href.includes('?') && !href.includes('#') ? (
    <Button component={Link} to={href} variant={outline ? 'outlined' : 'contained'}>
      {content}
    </Button>
  ) : (
    <Button component="a" href={href} variant={outline ? 'outlined' : 'contained'}>
      {content}
    </Button>
  );
};
