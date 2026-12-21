import { routePaths } from '../../routes/routePaths';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

type RoutePath = (typeof routePaths)[keyof typeof routePaths];
type BreadcrumbLink = { label: string; to: RoutePath };

export const PageBreadcrumbs = ({
  current,
  links = [],
}: {
  current: string;
  links?: BreadcrumbLink[];
}) => {
  const { t } = useTranslation();

  return (
    <Breadcrumbs
      aria-label={t('siteLayout.breadcrumb')}
      sx={{ '& a': { textUnderlineOffset: '.16em' }, '& ol': { m: 0, p: 0 }, mb: 1.5 }}
    >
      <Link to={routePaths.home}>{t('siteLayout.home')}</Link>
      {links.map(({ label, to }) => (
        <Link key={to} to={to}>
          {label}
        </Link>
      ))}
      <Typography aria-current="page" color="text.primary" component="span" variant="inherit">
        {current}
      </Typography>
    </Breadcrumbs>
  );
};
