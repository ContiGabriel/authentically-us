import { routePaths } from '../../routes/routePaths';
import { consultationLink, review } from '../../site';
import { brand } from '../../theme/tokens';
import { Action } from '../Action';
import { ContactDetails } from './ContactDetails';
import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import { Link } from '@tanstack/react-router';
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

export const SiteFooter = () => {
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
          <a href={review}>{t('siteLayout.leaveAGoogleReview')}</a>
        </FooterLinks>
      </Box>
    </Footer>
  );
};
