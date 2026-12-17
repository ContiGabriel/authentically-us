import { useChangeSessionMutation, useSessionQuery } from '../../queries/accountQueries';
import { isResourceGuidePath, resourceGuidePaths } from '../../routes/resourceGuides';
import { routePaths } from '../../routes/routePaths';
import routeTitles from '../../routes/site-routes.json';
import { AccountDropdown, AccountTrigger } from './accountMenuStyles';
import { Brand } from './Brand';
import { HeaderFrame, HeaderSurface, MobileToggle, PrimaryNav } from './headerStyles';
import { BookingNavLink, Dropdown, NavGroup, NavLink, NavTrigger } from './menuStyles';
import Close from '@mui/icons-material/Close';
import ExpandMore from '@mui/icons-material/ExpandMore';
import HomeWorkOutlined from '@mui/icons-material/HomeWorkOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import Menu from '@mui/icons-material/Menu';
import ButtonBase from '@mui/material/ButtonBase';
import { Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const SiteHeader = ({ path }: { path: string }) => {
  const { t } = useTranslation();
  const { data: session } = useSessionQuery();
  const signOut = useChangeSessionMutation();
  const headerRef = useRef<HTMLElement>(null);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdown, setDropdown] = useState<null | string>(null);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 8);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  const closeNav = () => {
    setDropdown(null);
    setMobileOpen(false);
  };

  useEffect(() => {
    if (!mobileOpen && !dropdown) return;

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsidePress);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress);
  }, [dropdown, mobileOpen]);

  const bookingLink = (mobile = false) => (
    <BookingNavLink mobile={mobile} onClick={closeNav} to={routePaths.clientPortal}>
      {t('siteLayout.bookADiscoveryCall')}
    </BookingNavLink>
  );

  const navGroup = (name: string, label: string, links: [string, string][], current = false) => (
    <NavGroup>
      <NavTrigger
        aria-controls={`${name}-links`}
        aria-current={current ? 'location' : undefined}
        aria-expanded={dropdown === name}
        onClick={() => setDropdown(dropdown === name ? null : name)}
        type="button"
      >
        {label} <ExpandMore aria-hidden="true" sx={{ fontSize: 15 }} />
      </NavTrigger>
      <Dropdown hidden={dropdown !== name} id={`${name}-links`}>
        {links.map(([label, href]) => {
          const [to, hash] = href.split('#');
          return (
            <Link
              activeOptions={{ exact: true, includeHash: true }}
              hash={hash}
              key={href}
              onClick={closeNav}
              to={to}
            >
              {label}
            </Link>
          );
        })}
      </Dropdown>
    </NavGroup>
  );

  return (
    <HeaderSurface scrolled={scrolled}>
      <HeaderFrame
        id="home"
        onBlur={event => {
          // Touch browsers can blur the trigger without a new focus target before a link click.
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeNav();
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
        <MobileToggle
          aria-controls="primary-nav"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? t('siteLayout.closeMenu') : t('siteLayout.openMenu')}
          onClick={() => (mobileOpen ? closeNav() : setMobileOpen(true))}
          type="button"
        >
          {mobileOpen ? <Close aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </MobileToggle>
        <PrimaryNav aria-label={t('siteLayout.mainNavigation')} id="primary-nav" open={mobileOpen}>
          {bookingLink(true)}
          <NavLink
            aria-current={path === routePaths.home ? 'page' : undefined}
            onClick={closeNav}
            to={routePaths.home}
          >
            {t('siteLayout.home')}
          </NavLink>
          {navGroup('about', t('siteLayout.about'), [
            [t('siteLayout.whoWeAre'), routePaths.whoWeAre],
            [t('siteLayout.meetTheFounders'), `${routePaths.whoWeAre}#founders`],
          ])}
          {navGroup('support', t('siteLayout.ourSupport'), [
            [t('siteLayout.exploreOurSupport'), routePaths.whatWeDo],
            [t('siteLayout.therapy'), routePaths.therapy],
            [t('siteLayout.practicalSupport'), routePaths.practicalSupport],
            [t('siteLayout.workplaceWellbeing'), routePaths.workplaceWellbeing],
          ])}
          {navGroup(
            'resources',
            t('siteLayout.resources'),
            [
              [t('resourceGuides.allResources'), routePaths.resources],
              ...resourceGuidePaths.map((guide): [string, string] => [
                t(routeTitles[guide]),
                guide,
              ]),
            ],
            path === routePaths.resources || isResourceGuidePath(path),
          )}
          <NavLink
            aria-current={path === routePaths.contact ? 'page' : undefined}
            onClick={closeNav}
            to={routePaths.contact}
          >
            {t('siteLayout.contact')}
          </NavLink>
          {session?.role && bookingLink()}
          {session?.role ? (
            <NavGroup>
              <AccountTrigger
                aria-controls="account-links"
                aria-expanded={dropdown === 'account'}
                aria-label={t('siteLayout.myAccount')}
                onClick={() => setDropdown(dropdown === 'account' ? null : 'account')}
                type="button"
              >
                {session.initials || (session.role === 'admin' ? 'A' : 'P')}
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
          ) : (
            <NavLink onClick={closeNav} to={routePaths.signIn}>
              {t('account.signIn')}
            </NavLink>
          )}
          {!session?.role && bookingLink()}
        </PrimaryNav>
      </HeaderFrame>
    </HeaderSurface>
  );
};
