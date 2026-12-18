import { PageBreadcrumbs } from '../../components/layout/PageBreadcrumbs';
import { routePaths } from '../../routes/routePaths';
import routeTitles from '../../routes/site-routes.json';
import { useTranslation } from 'react-i18next';

export type SupportPagePath =
  | typeof routePaths.practicalSupport
  | typeof routePaths.therapy
  | typeof routePaths.whatWeDo
  | typeof routePaths.workplaceWellbeing;

const supportPaths: SupportPagePath[] = [
  routePaths.whatWeDo,
  routePaths.therapy,
  routePaths.practicalSupport,
  routePaths.workplaceWellbeing,
];

export const isSupportPagePath = (path: string): path is SupportPagePath =>
  supportPaths.some(supportPath => supportPath === path);

export const SupportBreadcrumb = ({ path }: { path: SupportPagePath }) => {
  const { t } = useTranslation();
  const links =
    path === routePaths.whatWeDo
      ? [{ label: t('siteLayout.home'), to: routePaths.home }]
      : [
          { label: t('siteLayout.home'), to: routePaths.home },
          { label: t('siteLayout.exploreOurSupport'), to: routePaths.whatWeDo },
        ];

  return <PageBreadcrumbs current={t(routeTitles[path])} links={links} />;
};
