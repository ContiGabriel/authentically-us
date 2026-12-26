import { brand } from '../../theme/tokens';
import { PsychologyTodaySeal } from './PsychologyTodaySeal';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';

const badgeFrame = {
  alignItems: 'center',
  aspectRatio: '284 / 89',
  clipPath: 'inset(6.18% 1.4% round 999px)',
  display: 'flex',
  justifyContent: 'center',
  maxWidth: '100%',
  width: { md: 264, sm: 250, xs: 244 },
} as const;

const badgePanel = {
  ...badgeFrame,
  bgcolor: brand.white,
  padding: '8px 22px',
} as const;

const logoSx = {
  display: 'block',
  height: '100%',
  objectFit: 'contain',
  width: '100%',
} as const;

export const FooterAccreditations = () => {
  const { t } = useTranslation();
  return (
    <Box
      aria-label={t('siteLayout.professionalAccreditations')}
      component="section"
      sx={{
        alignItems: 'center',
        display: 'flex',
        flexWrap: 'wrap',
        gap: { sm: 2.5, xs: 1 },
        justifyContent: 'center',
        mt: { md: 5, xs: 3 },
      }}
    >
      <Box sx={badgePanel}>
        <Box
          alt={t('siteLayout.ncpsAccreditation')}
          component="img"
          height={235}
          loading="lazy"
          src="/images/accreditations/ncps-accredited-registrant.png"
          sx={logoSx}
          width={760}
        />
      </Box>
      <Box sx={{ ...badgePanel, paddingBlock: '14px' }}>
        <Box
          alt={t('siteLayout.bacpAccreditation')}
          component="img"
          height={339}
          loading="lazy"
          src="/images/accreditations/bacp-registered-member.png"
          sx={logoSx}
          width={760}
        />
      </Box>
      <Box sx={badgeFrame}>
        <PsychologyTodaySeal />
      </Box>
    </Box>
  );
};
