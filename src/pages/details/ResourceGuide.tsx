import { resourceGuides, type ResourceGuidePath } from '../../routes/resourceGuides';
import routeTitles from '../../routes/site-routes.json';
import { DetailCard, DetailIntro, PhotoPageHeading } from '../../theme/contentStyles';
import { ResourceBreadcrumb, ResourceGuideNavigation } from './ResourceGuideNavigation';
import { ResourceSteps, type ResourceStep } from './ResourceSteps';
import Stack from '@mui/material/Stack';
import { useTranslation } from 'react-i18next';

type GuideContent = {
  intro: string;
  note?: string;
  sections: {
    description: string;
    steps: ResourceStep[];
    tip?: string;
    title: string;
  }[];
};

export const ResourceGuide = ({ path }: { path: ResourceGuidePath }) => {
  const { t } = useTranslation();
  const { content, source } = resourceGuides[path];
  const guide = t(content, { returnObjects: true }) as GuideContent;

  return (
    <>
      <PhotoPageHeading
        sx={{
          '& h1': {
            fontSize: { md: 'clamp(2.4rem, 3.8vw, 3.85rem)', xs: 'clamp(2rem, 7vw, 2.6rem)' },
            textWrap: 'balance',
          },
        }}
      >
        <ResourceBreadcrumb path={path} />
        <h1>{t(routeTitles[path])}</h1>
      </PhotoPageHeading>
      <Stack spacing={3} sx={{ alignItems: 'flex-start', maxWidth: '52rem' }}>
        <DetailIntro>{guide.intro}</DetailIntro>
        {guide.note && <p>{guide.note}</p>}
        <Stack spacing={2} sx={{ width: '100%' }}>
          {guide.sections.map(({ description, steps, tip, title }) => (
            <DetailCard component="section" key={title}>
              <h2>{title}</h2>
              <p>{description}</p>
              <ResourceSteps steps={steps} />
              {tip && <p>{tip}</p>}
            </DetailCard>
          ))}
        </Stack>
        <p>
          <a href={source.url}>{t(source.label)}</a>
        </p>
        <ResourceGuideNavigation path={path} />
      </Stack>
    </>
  );
};
