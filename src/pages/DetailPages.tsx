import { isResourceGuidePath } from '../routes/resourceGuides';
import { routePaths } from '../routes/routePaths';
import routes from '../routes/site-routes.json';
import { PageSection, PhotoPageHeading } from '../theme/contentStyles';
import { publicPagePhotos } from '../theme/pageFlowStyles';
import { ContactPage } from './ContactPage';
import { PracticalSupport } from './details/PracticalSupport';
import { ResourceGuide } from './details/ResourceGuide';
import { ResourceHub } from './details/ResourceHub';
import { isSupportPagePath, SupportBreadcrumb } from './details/SupportBreadcrumb';
import { SupportHub } from './details/SupportHub';
import { Testimonials } from './details/Testimonials';
import { Therapy } from './details/Therapy';
import { WhereWeAre } from './details/WhereWeAre';
import { Who } from './details/Who';
import { WorkplaceWellbeing } from './details/WorkplaceWellbeing';
import { Accessibility, Privacy, Terms } from './Policies';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { ComponentType } from 'react';

const pages: Record<string, ComponentType> = {
  '/blank': Privacy,
  [routePaths.accessibility]: Accessibility,
  [routePaths.practicalSupport]: PracticalSupport,
  [routePaths.privacy]: Privacy,
  [routePaths.resources]: ResourceHub,
  [routePaths.terms]: Terms,
  [routePaths.testimonials]: Testimonials,
  [routePaths.therapy]: Therapy,
  [routePaths.whatWeDo]: SupportHub,
  [routePaths.whereWeAre]: WhereWeAre,
  [routePaths.whoWeAre]: Who,
  [routePaths.workplaceWellbeing]: WorkplaceWellbeing,
};

export const DetailPage = ({ path }: { path: string }) => {
  const { t } = useTranslation();

  if (path === routePaths.contact) return <ContactPage />;
  if (isResourceGuidePath(path)) {
    return (
      <PageSection component="article">
        <ResourceGuide path={path} />
      </PageSection>
    );
  }
  const Page = pages[path];
  const heading = (
    <>
      {isSupportPagePath(path) && <SupportBreadcrumb path={path} />}
      {path === routePaths.resources && <PageBreadcrumbs current={t('routes.resources')} />}
      {path === routePaths.whereWeAre && <PageBreadcrumbs current={t('routes.whereWeAre')} />}
      {path === routePaths.testimonials && <PageBreadcrumbs current={t('routes.testimonials')} />}
      <h1>{Page ? t(routes[path as keyof typeof routes]) : t('detailPages.pageNotFound')}</h1>
    </>
  );
  return (
    <PageSection component="article">
      {publicPagePhotos[path] ? <PhotoPageHeading>{heading}</PhotoPageHeading> : heading}
      {Page ? (
        <Page />
      ) : (
        <p>
          <Link to={routePaths.home}>{t('detailPages.returnToTheHomepage')}</Link>
        </p>
      )}
    </PageSection>
  );
};
import { PageBreadcrumbs } from '../components/layout/PageBreadcrumbs';
