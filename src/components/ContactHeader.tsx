import { useBusinessDetails } from '../queries/businessQueries';
import { emailHref, telephoneHref } from '../services/businessDetails';
import { brand } from '../theme/tokens';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

const contactLinkSx = {
  alignItems: 'center',
  color: brand.action,
  display: 'inline-flex',
  gap: 1,
  overflowWrap: 'anywhere',
  textUnderlineOffset: '.2em',
  width: 'fit-content',
} as const;

export const ContactHeader = () => {
  const { t } = useTranslation();
  const practiceContact = useBusinessDetails();

  return (
    <Box
      component="header"
      sx={{
        display: 'grid',
        minHeight: {
          md: 'clamp(15.5rem, 23vw, 24rem)',
          xs: 'calc(20rem + clamp(2rem, 4vw, 4rem) - var(--photo-header-top-padding, clamp(2rem, 4vw, 4rem)))',
        },
        placeItems: 'start',
        pt: { md: 'clamp(0.75rem, 2vw, 2.5rem)', xs: 0 },
      }}
    >
      <Stack spacing={2} sx={{ width: { md: '42%', xs: '100%' } }}>
        <Typography
          component="h1"
          id="contact-title"
          sx={{
            fontSize: 'clamp(2.6rem, 5vw, 4.7rem)',
            fontWeight: 760,
            letterSpacing: '-.06em',
            lineHeight: 1.05,
          }}
        >
          {t('contactPage.heading')}
        </Typography>
        <Typography
          sx={{ color: brand.ink, fontSize: 'clamp(1rem, 1.7vw, 1.2rem)', maxWidth: '36ch' }}
        >
          {t('contactPage.intro')}
        </Typography>
        <Stack spacing={1}>
          <Link href={telephoneHref(practiceContact.phone)} sx={contactLinkSx}>
            <PhoneOutlined aria-hidden="true" fontSize="small" sx={{ flexShrink: 0 }} />
            {practiceContact.phone}
          </Link>
          <Link href={emailHref(practiceContact.email)} sx={contactLinkSx}>
            <EmailOutlined aria-hidden="true" fontSize="small" sx={{ flexShrink: 0 }} />
            {practiceContact.email}
          </Link>
        </Stack>
      </Stack>
    </Box>
  );
};
