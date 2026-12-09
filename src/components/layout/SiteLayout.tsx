import { AccountProvider, useAccount } from '../../contexts/AccountProvider';
import { ContactDetails } from '../../pages/DetailPages';
import { useChangeSessionMutation } from '../../queries/accountQueries';
import { routePaths } from '../../routes/routePaths';
import routes from '../../routes/site-routes.json';
import { consultationLink, review } from '../../site';
import { brand } from '../../theme/tokens';
import { Action } from '../Action';
import { accountLabels, accountPages } from '../SignIn';
import { Brand } from './Brand';
import {
  AccountDot,
  AccountDropdown,
  AccountStatus,
  AccountTrigger,
  Dropdown,
  HeaderFrame,
  HeaderSurface,
  MobileToggle,
  NavGroup,
  NavLink,
  NavTrigger,
  PrimaryNav,
} from './Navigation';
import AccountCircleOutlined from '@mui/icons-material/AccountCircleOutlined';
import Close from '@mui/icons-material/Close';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Menu from '@mui/icons-material/Menu';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const Footer = styled('footer')({
  '& :focus-visible': { outlineColor: brand.leaf },
  '& .MuiButton-contained': {
    '&:hover, &:focus-visible': { background: '#d4dfa9', color: brand.teal },
    background: brand.leaf,
    color: brand.teal,
  },
  '& a:not(.MuiButton-root):hover': { color: brand.leaf },
  '& address svg': { color: brand.leaf },
  '& h2': { color: 'white' },
  background: brand.teal,
  color: 'white',
});

const FooterLinks = styled('div')({
  borderTop: '1px solid #ffffff66',
  display: 'flex',
  flexWrap: 'wrap',
  fontSize: '.94rem',
  gap: '.7rem 1.35rem',
  marginTop: '2rem',
  paddingTop: '1.25rem',
});

const FooterContactLink = styled(Link)({
  display: 'inline-block',
  fontWeight: 650,
  marginTop: '1rem',
  textUnderlineOffset: '.2em',
});

const SkipLink = styled('a')({
  '&:focus': { transform: 'translateY(0)' },
  background: 'white',
  left: '1rem',
  padding: '.75rem 1rem',
  position: 'fixed',
  top: '1rem',
  transform: 'translateY(-200%)',
  zIndex: 10,
});

const Header = ({ path }: { path: string }) => {
  const { t } = useTranslation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdown, setDropdown] = useState<null | string>(null);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 8);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  const { role } = useAccount();
  const changeSession = useChangeSessionMutation();
  const navigate = useNavigate();
  const signingOut = changeSession.isPending;
  const [accountError, setAccountError] = useState('');

  const signOut = async () => {
    setAccountError('');
    try {
      await changeSession.mutateAsync({ action: 'logout' });
      closeNav();
      await navigate({ replace: true, to: routePaths.home });
    } catch {
      setAccountError(t('siteLayout.couldNotSignOutPleaseTry'));
    }
  };

  const closeNav = () => {
    setDropdown(null);
    setMobileOpen(false);
  };

  const navGroup = (name: string, links: [string, string][]) => (
    <NavGroup>
      <NavTrigger
        aria-controls={`${name}-links`}
        aria-expanded={dropdown === name}
        onClick={() => setDropdown(dropdown === name ? null : name)}
        type="button"
      >
        {name === 'about' ? t('siteLayout.about') : t('siteLayout.ourSupport')}{' '}
        <ExpandMore aria-hidden="true" sx={{ fontSize: 15 }} />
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
          if (!event.currentTarget.contains(event.relatedTarget)) closeNav();
        }}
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
          {t('siteLayout.menu')}
        </MobileToggle>
        <PrimaryNav aria-label={t('siteLayout.mainNavigation')} id="primary-nav" open={mobileOpen}>
          <NavLink
            aria-current={path === routePaths.home ? 'page' : undefined}
            onClick={closeNav}
            to={routePaths.home}
          >
            {t('siteLayout.home')}
          </NavLink>
          {navGroup('about', [
            [t('siteLayout.whoWeAre'), routePaths.whoWeAre],
            [t('siteLayout.meetTheFounders'), `${routePaths.whoWeAre}#founders`],
          ])}
          {navGroup('support', [
            [t('siteLayout.exploreOurSupport'), routePaths.whatWeDo],
            [t('siteLayout.therapy'), routePaths.therapy],
            [t('siteLayout.practicalSupport'), `${routePaths.whatWeDo}#practical`],
            [t('siteLayout.community'), `${routePaths.home}#community`],
            [t('siteLayout.workplaceWellbeing'), `${routePaths.whatWeDo}#organisations`],
          ])}
          <NavLink
            aria-current={path === routePaths.resources ? 'page' : undefined}
            onClick={closeNav}
            to={routePaths.resources}
          >
            {t('siteLayout.resources')}
          </NavLink>
          <NavLink
            aria-current={path === routePaths.contact ? 'page' : undefined}
            onClick={closeNav}
            to={routePaths.contact}
          >
            {t('siteLayout.contact')}
          </NavLink>
          {role ? (
            <NavGroup>
              <AccountTrigger
                aria-controls="account-links"
                aria-expanded={dropdown === 'account'}
                aria-label={t('siteLayout.myAccountSignedIn')}
                onClick={() => {
                  setAccountError('');
                  setDropdown(dropdown === 'account' ? null : 'account');
                }}
                type="button"
              >
                <AccountCircleOutlined aria-hidden="true" fontSize="small" />{' '}
                {' ' + t('siteLayout.myAccount') + ' '} <AccountDot aria-hidden="true" />{' '}
                <ExpandMore aria-hidden="true" sx={{ fontSize: 15 }} />
              </AccountTrigger>
              <AccountDropdown hidden={dropdown !== 'account'} id="account-links">
                <AccountStatus>
                  <AccountDot aria-hidden="true" />
                  {t('siteLayout.signedIn')}
                </AccountStatus>
                <Link
                  aria-current={path === accountPages[role] ? 'page' : undefined}
                  onClick={closeNav}
                  to={accountPages[role]}
                >
                  {t(accountLabels[role])}
                </Link>
                <Button disabled={signingOut} onClick={() => void signOut()} type="button">
                  {signingOut ? t('siteLayout.signingOut') : t('siteLayout.signOut')}
                </Button>
                {accountError && <p role="alert">{accountError}</p>}
              </AccountDropdown>
            </NavGroup>
          ) : (
            role === null && (
              <NavLink
                aria-current={path === routePaths.signIn ? 'page' : undefined}
                onClick={closeNav}
                to={routePaths.signIn}
              >
                {t('siteLayout.signIn')}
              </NavLink>
            )
          )}
        </PrimaryNav>
      </HeaderFrame>
    </HeaderSurface>
  );
};

const LayoutFooter = () => {
  const { t } = useTranslation();
  return (
    <Footer id="contact">
      <Box
        sx={{
          '& h2': { fontSize: 'clamp(2rem, 3.6vw, 3.4rem)' },
          '& p': { fontSize: 'clamp(1rem, 1.3vw, 1.18rem)', marginTop: '.8rem', maxWidth: '38rem' },
          marginInline: 'auto',
          maxWidth: '96rem',
          padding: 'clamp(3.25rem, 6vw, 5.75rem) clamp(1.25rem, 5.05vw, 4.85rem)',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gap: 'clamp(1rem, 3vw, 2.65rem)',
            gridTemplateColumns: { sm: 'repeat(2, minmax(0, 1fr))', xs: '1fr' },
          }}
        >
          <div>
            <h2>{t('siteLayout.getInTouch')}</h2>
            <p>{t('siteLayout.haveAQuestionAboutCounsellingOr')}</p>
            <Action calendar href={consultationLink}>
              {t('siteLayout.bookAFreeConsultation')}
            </Action>
          </div>
          <div>
            <ContactDetails />
            <FooterContactLink to={routePaths.contact}>
              {t('siteLayout.contactAndVisitorInformation')}
            </FooterContactLink>
          </div>
        </Box>
        <FooterLinks>
          <span>Authentically Us CIC</span>
          <Link to={routePaths.terms}>{t('siteLayout.termsConditions')}</Link>
          <Link to={routePaths.privacy}>{t('siteLayout.privacyPolicy')}</Link>
          <Link to={routePaths.accessibility}>{t('siteLayout.accessibilityStatement')}</Link>
          <Link hash="newsletter" to={routePaths.resources}>
            {t('siteLayout.newsletter')}
          </Link>
          <Link to={routePaths.clientPortal}>{t('siteLayout.clientPortal')}</Link>
          <Link to={routePaths.signIn}>{t('siteLayout.accountAccess')}</Link>
          <a href={review}>{t('siteLayout.leaveAGoogleReview')}</a>
        </FooterLinks>
      </Box>
    </Footer>
  );
};

export const SiteLayout = () => {
  const { t } = useTranslation();

  const location = useRouterState({ select: state => state.location });
  const path = location.pathname.replace(/\/$/, '') || routePaths.home;

  useEffect(() => {
    const title =
      path === routePaths.adminPreview
        ? t('siteLayout.adminReportsPreview')
        : path === routePaths.bookingPreview
          ? t('siteLayout.consultationBookingPreview')
          : (routes[path as keyof typeof routes] && t(routes[path as keyof typeof routes])) ||
            t('siteLayout.pageNotFound');

    document.title = `${title} | Authentically Us CIC`;
    document
      .querySelector('meta[name=description]')
      ?.setAttribute('content', t('siteLayout.description'));

    const target = document.getElementById(location.hash.replace(/^#/, ''));
    target?.scrollIntoView();
  }, [path, location.hash, t]);

  return (
    <>
      <SkipLink href="#main-content">{t('siteLayout.skipToContent')}</SkipLink>
      <AccountProvider>
        <Header path={path} />
        <main id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </AccountProvider>
      <LayoutFooter />
    </>
  );
};
