import { useChangeSessionMutation, useSessionQuery } from '../../queries/accountQueries';
import { useBookingConfigQuery } from '../../queries/bookingQueries';
import { isResourceGuidePath } from '../../routes/resourceGuides';
import { routePaths } from '../../routes/routePaths';
import { brand } from '../../theme/tokens';
import { AccountAttentionBadge, AccountDropdown, AccountTrigger } from './accountMenuStyles';
import { Brand } from './Brand';
import { DisplayPreferencesDialog } from './DisplayPreferencesDialog';
import {
  HeaderControls,
  HeaderFrame,
  HeaderSurface,
  MobileToggle,
  PrimaryNav,
  compactHeaderMedia,
} from './headerStyles';
import { BookingNavLink, Dropdown, NavGroup, NavLink, NavTrigger } from './menuStyles';
import { ResourceMenu } from './ResourceMenu';
import { useAccountAttention } from './useAccountAttention';
import AccessibilityNewOutlined from '@mui/icons-material/AccessibilityNewOutlined';
import Close from '@mui/icons-material/Close';
import ExpandMore from '@mui/icons-material/ExpandMore';
import HomeWorkOutlined from '@mui/icons-material/HomeWorkOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import Menu from '@mui/icons-material/Menu';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import { Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const SiteHeader = ({ hash, path }: { hash: string; path: string }) => {
  const { t } = useTranslation();
  const { data: session } = useSessionQuery();
  const attentionCount = useAccountAttention(session?.role);
  const signOut = useChangeSessionMutation();
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [dropdown, setDropdown] = useState<null | string>(null);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 8);

  const currentHref =
    path === routePaths.whoWeAre && hash.replace(/^#/, '') === 'founders'
      ? path + '#founders'
      : path;
  const aboutLinks: [string, string][] = [
    [t('siteLayout.whoWeAre'), routePaths.whoWeAre],
    [t('siteLayout.meetTheFounders'), `${routePaths.whoWeAre}#founders`],
    [t('routes.whereWeAre'), routePaths.whereWeAre],
    [t('routes.testimonials'), routePaths.testimonials],
  ];
  const supportLinks: [string, string][] = [
    [t('siteLayout.allSupport'), routePaths.whatWeDo],
    [t('siteLayout.therapy'), routePaths.therapy],
    [t('siteLayout.practicalSupport'), routePaths.practicalSupport],
    [t('siteLayout.workplaceWellbeing'), routePaths.workplaceWellbeing],
  ];
  const activeGroup =
    path === routePaths.resources || isResourceGuidePath(path)
      ? 'resources'
      : Object.entries({
          about: aboutLinks,
          support: supportLinks,
        }).find(([, links]) => links.some(([, href]) => href === currentHref))?.[0];

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  useEffect(() => {
    const nav = navRef.current;
    if (!mobileOpen || !nav) return;
    const current = Array.from(nav.querySelectorAll<HTMLElement>('[aria-current="page"]')).find(
      link => link.getClientRects().length > 0,
    );
    if (!current) return;
    const item = current.getBoundingClientRect();
    const menu = nav.getBoundingClientRect();
    if (item.top < menu.top || item.bottom > menu.bottom)
      nav.scrollTop += item.top - menu.top - (menu.height - item.height) / 2;
  }, [currentHref, mobileOpen]);

  const closeNav = () => {
    setDropdown(null);
    setMobileOpen(false);
  };

  useEffect(() => {
    if (preferencesOpen || (!mobileOpen && !dropdown)) return;

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsidePress);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress);
  }, [dropdown, mobileOpen, preferencesOpen]);

  const openPreferences = () => {
    setDropdown(null);
    setPreferencesOpen(true);
  };

  const bookingConfig = useBookingConfigQuery();
  const bookingLink = (mobile = false) =>
    bookingConfig.data?.bookingEnabled && (
      <BookingNavLink
        aria-current={path === routePaths.discoveryCall ? 'page' : undefined}
        mobile={mobile}
        onClick={closeNav}
        to={routePaths.discoveryCall}
      >
        {t('siteLayout.bookADiscoveryCall')}
      </BookingNavLink>
    );

  const navGroup = (name: string, label: string, links?: [string, string][]) => (
    <NavGroup>
      <NavTrigger
        aria-controls={`${name}-links`}
        aria-current={activeGroup === name ? 'location' : undefined}
        aria-expanded={dropdown === name}
        onClick={() => setDropdown(dropdown === name ? null : name)}
        type="button"
      >
        {label} <ExpandMore aria-hidden="true" sx={{ fontSize: 15 }} />
      </NavTrigger>
      <Dropdown hidden={dropdown !== name} id={`${name}-links`}>
        {links
          ? links.map(([label, href]) => {
              const [to, hash] = href.split('#');
              return (
                <Link
                  activeOptions={{ exact: true, includeHash: true }}
                  aria-current={href === currentHref ? 'page' : undefined}
                  hash={hash}
                  key={href}
                  onClick={closeNav}
                  to={to}
                >
                  {label}
                </Link>
              );
            })
          : dropdown === name && <ResourceMenu path={path} onSelect={closeNav} />}
      </Dropdown>
    </NavGroup>
  );

  return (
    <HeaderSurface scrolled={scrolled}>
      <HeaderFrame
        id="home"
        onBlur={event => {
          // Touch browsers can blur the trigger without a new focus target before a link click.
          if (
            !preferencesOpen &&
            event.relatedTarget &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            closeNav();
        }}
        ref={headerRef}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            const trigger = dropdown
              ? event.currentTarget.querySelector(`[aria-controls="${dropdown}-links"]`)
              : event.currentTarget.querySelector('[aria-controls="primary-nav"]');
            if (dropdown) setDropdown(null);
            else setMobileOpen(false);
            if (trigger instanceof HTMLElement) trigger.focus();
          }
        }}
      >
        <Brand />
        <PrimaryNav
          aria-label={t('siteLayout.mainNavigation')}
          id="primary-nav"
          open={mobileOpen}
          ref={navRef}
        >
          {bookingLink(true)}
          <NavLink
            activeOptions={{ exact: true }}
            aria-current={path === routePaths.home ? 'page' : undefined}
            onClick={closeNav}
            to={routePaths.home}
          >
            {t('siteLayout.home')}
          </NavLink>
          {navGroup('about', t('siteLayout.about'), aboutLinks)}
          {navGroup('support', t('siteLayout.ourSupport'), supportLinks)}
          {navGroup('resources', t('siteLayout.resources'))}
          <NavLink
            aria-current={path === routePaths.contact ? 'page' : undefined}
            onClick={closeNav}
            to={routePaths.contact}
          >
            {t('siteLayout.contact')}
          </NavLink>
          {session?.role && bookingLink()}
          {!session?.role && (
            <NavLink
              aria-current={path === routePaths.signIn ? 'page' : undefined}
              onClick={closeNav}
              to={routePaths.signIn}
            >
              {t('account.signIn')}
            </NavLink>
          )}
          {!session?.role && bookingLink()}
          <Button
            aria-haspopup="dialog"
            onClick={openPreferences}
            startIcon={<AccessibilityNewOutlined />}
            sx={{
              color: brand.teal,
              [compactHeaderMedia]: {
                display: 'flex',
                justifyContent: 'flex-start',
                minHeight: '2.75rem',
                textTransform: 'none',
              },
              display: 'none',
            }}
          >
            {t('displayPreferences.title')}
          </Button>
        </PrimaryNav>
        <HeaderControls>
          <IconButton
            aria-haspopup="dialog"
            aria-label={t('displayPreferences.title')}
            title={t('displayPreferences.title')}
            onClick={openPreferences}
            sx={{
              color: brand.teal,
              [compactHeaderMedia]: { display: 'none' },
              height: '2.75rem',
              width: '2.75rem',
            }}
          >
            <AccessibilityNewOutlined />
          </IconButton>
          {session?.role ? (
            <NavGroup>
              <AccountTrigger
                aria-controls="account-links"
                aria-expanded={dropdown === 'account'}
                aria-label={
                  attentionCount > 0
                    ? t('siteLayout.myAccountWithAttention', { count: attentionCount })
                    : t('siteLayout.myAccount')
                }
                onClick={() => {
                  setMobileOpen(false);
                  setDropdown(dropdown === 'account' ? null : 'account');
                }}
                type="button"
              >
                {session.initials || (session.role === 'admin' ? 'A' : 'P')}
                {attentionCount > 0 && (
                  <AccountAttentionBadge aria-hidden="true">
                    {attentionCount > 99 ? '99+' : attentionCount}
                  </AccountAttentionBadge>
                )}
              </AccountTrigger>
              <AccountDropdown hidden={dropdown !== 'account'} id="account-links">
                <Link
                  onClick={closeNav}
                  to={session.role === 'admin' ? routePaths.admin : routePaths.practitioner}
                >
                  <HomeWorkOutlined aria-hidden fontSize="small" />
                  {t(session.role === 'admin' ? 'routes.staffPortal' : 'practitionerPortal.title')}
                </Link>
                <ButtonBase
                  disabled={signOut.isPending}
                  onClick={() => signOut.mutate({ action: 'logout' }, { onSuccess: closeNav })}
                  type="button"
                >
                  <LogoutOutlined aria-hidden fontSize="small" />
                  {t('siteLayout.signOut')}
                </ButtonBase>
                {signOut.error && <div role="alert">{signOut.error.message}</div>}
              </AccountDropdown>
            </NavGroup>
          ) : null}
          <MobileToggle
            aria-controls="primary-nav"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t('siteLayout.closeMenu') : t('siteLayout.openMenu')}
            onClick={() => {
              setDropdown(mobileOpen ? null : (activeGroup ?? null));
              setMobileOpen(!mobileOpen);
            }}
            type="button"
          >
            {mobileOpen ? <Close aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </MobileToggle>
        </HeaderControls>
      </HeaderFrame>
      <DisplayPreferencesDialog open={preferencesOpen} onClose={() => setPreferencesOpen(false)} />
    </HeaderSurface>
  );
};
