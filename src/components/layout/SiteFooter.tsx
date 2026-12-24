import { useBusinessDetails } from '../../queries/businessQueries';
import { routePaths } from '../../routes/routePaths';
import { consultationLink } from '../../site';
import { brand } from '../../theme/tokens';
import { Action } from '../Action';
import { useCookiePreferences } from '../privacy/CookiePreferencesContext';
import { ContactDetails } from './ContactDetails';
import { FooterAccreditations } from './FooterAccreditations';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

const copyrightYear = new Date().getFullYear();

const Footer = styled('footer')({
  '& :focus-visible': { outlineColor: brand.leaf },
  '& a:not(.MuiButton-root):hover': { color: brand.leaf },
  '& address svg': { color: brand.leaf },
  '& h2': { color: brand.white },
  background: brand.tealSurface,
  color: brand.white,
});

const FooterLinks = styled('div')({
  alignItems: 'center',
  borderTop: `1px solid ${brand.footerDivider}`,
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

export const SiteFooter = () => {
  const { t } = useTranslation();
  const details = useBusinessDetails();
  const { openSettings } = useCookiePreferences();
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
            <p style={{ paddingBottom: '1rem' }}>
              {t('siteLayout.haveAQuestionAboutCounsellingOr')}
            </p>
            <Action calendar href={consultationLink}>
              {t('siteLayout.bookADiscoveryCall')}
            </Action>
          </div>
          <div>
            <ContactDetails />
            <FooterContactLink to={routePaths.contact}>
              {t('siteLayout.contactAndVisitorInformation')}
            </FooterContactLink>
          </div>
        </Box>
        <FooterAccreditations />
        <FooterLinks>
          <span>{details.name}</span>
          <Link to={routePaths.terms}>{t('siteLayout.termsConditions')}</Link>
          <Link to={routePaths.privacy}>{t('siteLayout.privacyPolicy')}</Link>
          <Button
            onClick={openSettings}
            sx={{
              color: 'inherit',
              font: 'inherit',
              p: 0,
              textDecoration: 'underline',
              textTransform: 'none',
            }}
          >
            {t('cookiePreferences.title')}
          </Button>
          <Link to={routePaths.accessibility}>{t('siteLayout.accessibilityStatement')}</Link>
          {details.reviewUrl && (
            <a href={details.reviewUrl} rel="noopener noreferrer" target="_blank">
              {t('siteLayout.leaveAGoogleReview')}
            </a>
          )}
          <Box component="span" sx={{ fontSize: '.85rem', ml: { md: 'auto', xs: 0 } }}>
            {t('siteLayout.websiteCredit', { year: copyrightYear })}{' '}
            <a href="mailto:gconti76@gmail.com">Gabriel Conti</a>
          </Box>
        </FooterLinks>
      </Box>
    </Footer>
  );
};
