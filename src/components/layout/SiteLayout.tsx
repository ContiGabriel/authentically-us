import { useBusinessDetails } from '../../queries/businessQueries';
import { routePaths } from '../../routes/routePaths';
import { pageMetadata } from '../../routes/searchMetadata';
import routes from '../../routes/site-routes.json';
import { useAccessibilityPreferences } from '../../theme/AccessibilityPreferences';
import {
  photoPageFlow,
  portalPageFlow,
  portalWorkspaceMedia,
  publicPageFlow,
  publicPagePhotos,
  signInPageFlow,
} from '../../theme/pageFlowStyles';
import { brand } from '../../theme/tokens';
import { BookingReceiptContext } from '../booking/BookingReceiptContext';
import { PortalHelpProvider } from '../help/PortalHelpProvider';
import { CookiePreferencesProvider } from '../privacy/CookiePreferencesProvider';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import { Outlet, useRouterState } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { BookingReceiptDetails } from '../booking/BookingReceipt';

const SkipLink = styled('a')({
  '&:focus': { transform: 'translateY(0)' },
  background: brand.surface,
  color: brand.ink,
  left: '1rem',
  padding: '.75rem 1rem',
  position: 'fixed',
  top: '1rem',
  transform: 'translateY(-200%)',
  zIndex: 1201,
});

export const SiteLayout = () => {
  const { t } = useTranslation();
  const { name } = useBusinessDetails();
  const { paused } = useAccessibilityPreferences();
  const [receipt, setReceipt] = useState<BookingReceiptDetails | null>(null);

  const location = useRouterState({ select: state => state.location });
  const path = location.pathname.replace(/\/$/, '') || routePaths.home;
  const previousPathRef = useRef(path);
  const mainRef = useRef<HTMLElement>(null);
  const photo = publicPagePhotos[path];
  const signIn = path === routePaths.signIn;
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

    const metadata = pageMetadata(path, name, title, t('siteLayout.description'));
    document.title = metadata.title;
    document.querySelector('meta[name=description]')?.setAttribute('content', metadata.description);

    const target = document.getElementById(location.hash.replace(/^#/, ''));
    target?.scrollIntoView();
  }, [path, location.hash, t, name]);

  useEffect(() => {
    const changed = previousPathRef.current !== path;
    previousPathRef.current = path;
    const main = mainRef.current;
    if (!changed || location.hash || !main) return;
    main.focus({ preventScroll: true });
    if (paused || portal || signIn) return;
    const transition = main.animate?.([{ opacity: 0.55 }, { opacity: 1 }], {
      duration: 240,
      easing: 'ease-out',
    });
    return () => transition?.cancel();
  }, [path, location.hash, paused, portal, signIn]);

  return (
    <CookiePreferencesProvider showBanner={!portal && !signIn}>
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
          ref={mainRef}
          sx={[
            {
              flex: '1 0 auto',
            },
            usePageFlow && publicPageFlow,
            signIn && signInPageFlow,
            portal && portalPageFlow,
            photo ? photoPageFlow(photo, path) : false,
          ]}
          tabIndex={-1}
        >
          <BookingReceiptContext value={{ receipt, setReceipt }}>
            <PortalHelpProvider
              scope={portal ? (path.endsWith('/help') ? path : path.split('/')[1]) : 'public'}
            >
              <Outlet />
            </PortalHelpProvider>
          </BookingReceiptContext>
        </Box>
        {!portal && !signIn && <SiteFooter />}
      </Box>
    </CookiePreferencesProvider>
  );
};
