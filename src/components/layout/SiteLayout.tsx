import { useBusinessDetails } from '../../queries/businessQueries';
import { routePaths } from '../../routes/routePaths';
import routes from '../../routes/site-routes.json';
import {
  photoPageFlow,
  portalPageFlow,
  portalWorkspaceMedia,
  publicPageFlow,
  publicPagePhotos,
} from '../../theme/pageFlowStyles';
import { brand } from '../../theme/tokens';
import { BookingReceiptContext } from '../booking/BookingReceiptContext';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import { Outlet, useRouterState } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { BookingReceiptDetails } from '../booking/BookingReceipt';

const SkipLink = styled('a')({
  '&:focus': { transform: 'translateY(0)' },
  background: brand.white,
  left: '1rem',
  padding: '.75rem 1rem',
  position: 'fixed',
  top: '1rem',
  transform: 'translateY(-200%)',
  zIndex: 10,
});

export const SiteLayout = () => {
  const { t } = useTranslation();
  const { name } = useBusinessDetails();
  const [receipt, setReceipt] = useState<BookingReceiptDetails | null>(null);

  const location = useRouterState({ select: state => state.location });
  const path = location.pathname.replace(/\/$/, '') || routePaths.home;
  const photo = publicPagePhotos[path];
  const portal =
    path === routePaths.admin ||
    path.startsWith(routePaths.admin + '/') ||
    path === routePaths.practitioner ||
    path.startsWith(routePaths.practitioner + '/');
  const usePageFlow =
    !portal &&
    path !== routePaths.home &&
    path !== routePaths.adminPreview &&
    path !== routePaths.bookingPreview;

  useEffect(() => {
    const title =
      path === routePaths.adminPreview
        ? t('siteLayout.adminReportsPreview')
        : path === routePaths.bookingPreview
          ? t('siteLayout.consultationBookingPreview')
          : (routes[path as keyof typeof routes] && t(routes[path as keyof typeof routes])) ||
            t('siteLayout.pageNotFound');

    document.title = `${title} | ${name}`;
    document
      .querySelector('meta[name=description]')
      ?.setAttribute('content', t('siteLayout.description'));

    const target = document.getElementById(location.hash.replace(/^#/, ''));
    target?.scrollIntoView();
  }, [path, location.hash, t, name]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100dvh',
        ...(portal && { [portalWorkspaceMedia]: { height: '100dvh', overflow: 'hidden' } }),
      }}
    >
      <SkipLink href="#main-content">{t('siteLayout.skipToContent')}</SkipLink>
      <SiteHeader hash={location.hash} path={path} />
      <Box
        component="main"
        id="main-content"
        sx={[
          {
            flex: '1 0 auto',
            ...(path === routePaths.signIn && { display: 'grid', placeItems: 'center' }),
          },
          usePageFlow && publicPageFlow,
          portal && portalPageFlow,
          photo ? photoPageFlow(photo, path) : false,
        ]}
        tabIndex={-1}
      >
        <BookingReceiptContext value={{ receipt, setReceipt }}>
          <Outlet />
        </BookingReceiptContext>
      </Box>
      {!portal && <SiteFooter />}
    </Box>
  );
};
