import { DetailIntro, GuideList } from '../../theme/contentStyles';
import { Newsletter } from './Newsletter';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import { useTranslation } from 'react-i18next';

const guides = [
  [
    'detailPages.sleepHygieneWindDownGuide',
    'e6de46_4d34d3aefc2b41c58282f1e1c3fe3f42.pdf',
    'sleep-hygiene-and-wind-down.pdf',
  ],
  [
    'detailPages.dailyGroundingTechniquesGuide',
    'e6de46_c30e76a1797b42d58778ffd883022dce.pdf',
    'daily-grounding-techniques.pdf',
  ],
  [
    'detailPages.breathworkBasicsGuide',
    'e6de46_cc98d6cb51d04ec89cf6b43cd2871ec9.pdf',
    'breathwork-basics.pdf',
  ],
  [
    'detailPages.somaticResetGuide',
    'e6de46_8e68348fa7a344ae977af83aab35720f.pdf',
    'somatic-reset.pdf',
  ],
];

export const ResourceHub = () => {
  const { t } = useTranslation();
  return (
    <>
      <DetailIntro>{t('detailPages.freeGuidesWorkbooksAndTemplatesFor')}</DetailIntro>
      <GuideList>
        {guides.map(([title, file, downloadName]) => (
          <li key={file}>
            <a download={downloadName} href={`/_files/ugd/${file}`}>
              <FileDownloadOutlinedIcon aria-hidden="true" />
              <span>{t(title)}</span>
              <small>{t('detailPages.downloadPdf')}</small>
            </a>
          </li>
        ))}
      </GuideList>
      <Newsletter />
    </>
  );
};
