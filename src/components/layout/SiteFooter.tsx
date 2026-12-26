import { useBusinessDetails } from '../../queries/businessQueries';
import { routePaths } from '../../routes/routePaths';
import { consultationLink } from '../../site';
import { brand } from '../../theme/tokens';
import { Action } from '../Action';
import { useCookiePreferences } from '../privacy/CookiePreferencesContext';
import { ContactDetails } from './ContactDetails';
import { FooterAccreditations } from './FooterAccreditations';
import Facebook from '@mui/icons-material/Facebook';
import Instagram from '@mui/icons-material/Instagram';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

const copyrightYear = new Date().getFullYear();

const Footer = styled('footer')({
  '& :focus-visible': { outlineColor: brand.leaf },
  '& a:not(.MuiButton-root):hover': { color: brand.leaf },
  '& address': { lineHeight: 1.5 },
  '& address svg': { color: brand.leaf },
  '& h2': { color: brand.white },
  '& h3': { color: brand.white, fontSize: '1.2rem', fontWeight: 700, margin: '0 0 1rem' },
  background: brand.tealSurface,
  color: brand.white,
});

const FooterLinks = styled('div')({
  alignItems: 'center',
  borderTop: `1px solid ${brand.footerDivider}`,
  display: 'flex',
  flexWrap: 'wrap',
  fontSize: '.9rem',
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
  const hasConnections = Boolean(details.facebookUrl || details.instagramUrl || details.reviewUrl);
  const { openSettings } = useCookiePreferences();
  return (
    <Footer id="contact">
      <Box
        sx={{
          '& h2': { fontSize: 'clamp(2rem, 3vw, 2.8rem)' },
          '& p': { fontSize: '1.05rem', lineHeight: 1.55, marginTop: '.8rem', maxWidth: '34ch' },
          marginInline: 'auto',
          maxWidth: '96rem',
          overflowWrap: 'anywhere',
          padding: 'clamp(2.5rem, 4vw, 4rem) clamp(1.25rem, 5.05vw, 4.85rem) 2rem',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gap: 'clamp(1.75rem, 4vw, 3.5rem)',
            gridTemplateColumns: {
              md: 'minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, .65fr)',
              sm: 'repeat(2, minmax(0, 1fr))',
              xs: '1fr',
            },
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
          <Box sx={{ gridColumn: { md: hasConnections ? 'auto' : '2 / -1' } }}>
            <h3>{t('siteLayout.footerContactDetails')}</h3>
            <ContactDetails />
            <FooterContactLink to={routePaths.contact}>
              {t('siteLayout.contactAndVisitorInformation')}
            </FooterContactLink>
          </Box>
          {hasConnections && (
            <Box sx={{ gridColumn: { md: 'auto', sm: '1 / -1' } }}>
              <h3>{t('siteLayout.footerConnect')}</h3>
              <Box
                sx={{
                  alignItems: { md: 'flex-start', xs: 'center' },
                  display: 'flex',
                  flexDirection: { md: 'column', xs: 'row' },
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
                {(details.facebookUrl || details.instagramUrl) && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {[
                      { Icon: Facebook, label: 'Facebook', url: details.facebookUrl },
                      { Icon: Instagram, label: 'Instagram', url: details.instagramUrl },
                    ].map(
                      ({ Icon, label, url }) =>
                        url && (
                          <IconButton
                            key={label}
                            aria-label={label}
                            href={url}
                            rel="noopener noreferrer"
                            target="_blank"
                            title={label}
                            sx={{
                              '&:hover': { bgcolor: brand.footerDivider },
                              border: `1px solid ${brand.footerDivider}`,
                              color: brand.white,
                              height: 44,
                              width: 44,
                            }}
                          >
                            <Icon />
                          </IconButton>
                        ),
                    )}
                  </Box>
                )}
                {details.reviewUrl && (
                  <a href={details.reviewUrl} rel="noopener noreferrer" target="_blank">
                    {t('siteLayout.leaveAGoogleReview')}
                  </a>
                )}
              </Box>
            </Box>
          )}
        </Box>
        <FooterAccreditations />
        <FooterLinks>
          <Box component="span" sx={{ fontWeight: 700 }}>
            {details.name}
          </Box>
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
          <Box
            component="span"
            sx={{
              fontSize: '.85rem',
              ml: { lg: 'auto', xs: 0 },
              width: { lg: 'auto', xs: '100%' },
            }}
          >
            {t('siteLayout.websiteCredit', { year: copyrightYear })}{' '}
            <a href="mailto:gconti76@gmail.com">Gabriel Conti</a>
          </Box>
        </FooterLinks>
      </Box>
    </Footer>
  );
};
