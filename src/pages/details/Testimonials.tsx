import { routePaths } from '../../routes/routePaths';
import { brand } from '../../theme/tokens';
import ChatBubbleOutlined from '@mui/icons-material/ChatBubbleOutlined';
import ExploreOutlined from '@mui/icons-material/ExploreOutlined';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import LightbulbOutlined from '@mui/icons-material/LightbulbOutlined';
import SpaOutlined from '@mui/icons-material/SpaOutlined';
import WbSunnyOutlined from '@mui/icons-material/WbSunnyOutlined';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const feedback = [
  { Icon: SpaOutlined, quote: 'ease', service: 'psychotherapy' },
  { Icon: ExploreOutlined, quote: 'space', service: 'adhd' },
  { Icon: ChatBubbleOutlined, quote: 'trust', service: 'psychotherapy' },
  { Icon: WbSunnyOutlined, quote: 'tools', service: 'psychotherapy' },
  { Icon: FavoriteBorder, quote: 'grief', service: 'psychotherapy' },
  { Icon: LightbulbOutlined, quote: 'insight', service: 'psychotherapy' },
] as const;

export const Testimonials = () => {
  const { t } = useTranslation();
  return (
    <Box sx={{ maxWidth: '76rem' }}>
      <Typography sx={{ color: brand.muted, lineHeight: 1.65 }}>
        {t('testimonials.intro')}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gap: { md: 3, xs: 2 },
          gridTemplateColumns: { md: 'repeat(2, minmax(0, 1fr))', xs: '1fr' },
          my: { md: 5, xs: 3 },
        }}
      >
        {feedback.map(({ Icon, quote, service }, index) => (
          <Stack
            component="section"
            key={quote}
            sx={{
              alignItems: 'flex-start',
              bgcolor: [0, 3, 4].includes(index) ? brand.tint : brand.surface,
              border: `1px solid ${brand.border}`,
              borderRadius: '1.5rem',
              m: 0,
              p: { md: 4, xs: 3 },
            }}
          >
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, mb: 2 }}>
              <Box
                sx={{
                  bgcolor: brand.paper,
                  borderRadius: '50%',
                  color: brand.action,
                  display: 'grid',
                  flexShrink: 0,
                  height: 48,
                  placeItems: 'center',
                  width: 48,
                }}
              >
                <Icon aria-hidden="true" />
              </Box>
              <Typography
                component="h2"
                sx={{
                  color: brand.teal,
                  fontFamily: brand.serif,
                  fontSize: 'clamp(1.55rem, 2vw, 2rem)',
                  lineHeight: 1.18,
                  textWrap: 'balance',
                }}
              >
                {t(`testimonials.headings.${quote}`)}
              </Typography>
            </Stack>
            <Box
              sx={{
                color: brand.ink,
                fontSize: '1.08rem',
                lineHeight: 1.65,
                m: 0,
              }}
            >
              {t(`testimonials.${quote}`)}
            </Box>
            <Box
              sx={{ color: brand.muted, fontSize: '.9rem', fontWeight: 650, mt: 'auto', pt: 2.5 }}
            >
              {t(`testimonials.${service}`)}
            </Box>
          </Stack>
        ))}
      </Box>
      <Link to={routePaths.whoWeAre} hash="founders">
        {t('testimonials.founders')}
      </Link>
    </Box>
  );
};
