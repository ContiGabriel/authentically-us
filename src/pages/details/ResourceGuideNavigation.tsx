import { resourceGuidePaths, type ResourceGuidePath } from '../../routes/resourceGuides';
import { routePaths } from '../../routes/routePaths';
import routeTitles from '../../routes/site-routes.json';
import { brand } from '../../theme/tokens';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const ResourceBreadcrumb = ({ path }: { path: ResourceGuidePath }) => {
  const { t } = useTranslation();
  return (
    <Breadcrumbs
      aria-label={t('resourceGuides.breadcrumb')}
      sx={{ '& a': { textUnderlineOffset: '.16em' }, '& ol': { m: 0, p: 0 }, mb: 1.5 }}
    >
      <Link to={routePaths.resources}>{t('routes.resources')}</Link>
      <Typography aria-current="page" color="text.primary" component="span" variant="inherit">
        {t(routeTitles[path])}
      </Typography>
    </Breadcrumbs>
  );
};

export const ResourceGuideNavigation = ({ path }: { path: ResourceGuidePath }) => {
  const { t } = useTranslation();
  const index = resourceGuidePaths.indexOf(path);
  const neighbours = [
    {
      destination: resourceGuidePaths[index - 1],
      Icon: ArrowBack,
      label: t('resourceGuides.previousGuide'),
    },
    {
      destination: resourceGuidePaths[index + 1],
      Icon: ArrowForward,
      label: t('resourceGuides.nextGuide'),
    },
  ];

  return (
    <Stack
      aria-label={t('resourceGuides.guideNavigation')}
      component="nav"
      spacing={2}
      sx={{ borderTop: `1px solid ${brand.border}`, pt: 2.5, width: '100%' }}
    >
      <Box
        sx={{
          display: 'grid',
          gap: 1.25,
          gridTemplateColumns: { sm: 'repeat(2, minmax(0, 1fr))', xs: '1fr' },
        }}
      >
        {neighbours.map(
          ({ destination, Icon, label }, position) =>
            destination && (
              <ButtonBase
                component={Link}
                key={destination}
                to={destination}
                sx={{
                  '&:hover, &:focus-visible': {
                    bgcolor: brand.tint,
                    borderColor: brand.bookingControlBorder,
                  },
                  bgcolor: brand.surface,
                  border: `1px solid ${brand.border}`,
                  borderRadius: 2.5,
                  color: brand.teal,
                  flexDirection: position === 0 ? 'row' : 'row-reverse',
                  gap: 1.25,
                  gridColumn: { sm: position + 1, xs: 'auto' },
                  justifyContent: 'space-between',
                  minHeight: '4.75rem',
                  p: 1.5,
                  textAlign: position === 0 ? 'start' : 'end',
                }}
              >
                <Box
                  component="span"
                  sx={{
                    bgcolor: brand.tint,
                    borderRadius: '50%',
                    color: brand.action,
                    display: 'grid',
                    flexShrink: 0,
                    height: '2.25rem',
                    placeItems: 'center',
                    width: '2.25rem',
                  }}
                >
                  <Icon aria-hidden="true" fontSize="small" />
                </Box>
                <Stack component="span" spacing={0.25} sx={{ flex: 1, minWidth: 0 }}>
                  <Typography component="span" sx={{ color: brand.muted }} variant="caption">
                    {label}
                  </Typography>
                  <Typography
                    component="strong"
                    sx={{ fontWeight: 700, lineHeight: 1.25 }}
                    variant="body2"
                  >
                    {t(routeTitles[destination])}
                  </Typography>
                </Stack>
              </ButtonBase>
            ),
        )}
      </Box>
      <Button
        component={Link}
        startIcon={<MenuBookOutlined />}
        to={routePaths.resources}
        sx={{ alignSelf: 'center', color: brand.teal, textTransform: 'none' }}
      >
        {t('resourceGuides.backToResources')}
      </Button>
    </Stack>
  );
};
