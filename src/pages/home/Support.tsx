import { Action } from '../../components/Action';
import { useBookingConfigQuery } from '../../queries/bookingQueries';
import { consultationLink } from '../../site';
import { ContentSection, DetailCard, SupportGrid } from '../../theme/homeStyles';
import ChatBubbleOutlined from '@mui/icons-material/ChatBubbleOutlined';
import ExploreOutlined from '@mui/icons-material/ExploreOutlined';
import QuestionAnswerOutlined from '@mui/icons-material/QuestionAnswerOutlined';
import { useTranslation } from 'react-i18next';

const steps = [
  { Icon: ChatBubbleOutlined, key: 'share' },
  { Icon: QuestionAnswerOutlined, key: 'ask' },
  { Icon: ExploreOutlined, key: 'decide' },
] as const;

export const Support = () => {
  const { t } = useTranslation();
  const booking = useBookingConfigQuery();
  if (!booking.data?.bookingEnabled) return null;

  return (
    <ContentSection aria-labelledby="support-title" id="support">
      <h2 id="support-title">{t('home.discoveryGuide.title')}</h2>
      <p>{t('home.discoveryGuide.intro')}</p>
      <SupportGrid>
        {steps.map(({ Icon, key }) => (
          <DetailCard key={key}>
            <Icon aria-hidden="true" />
            <h3>{t('home.discoveryGuide.' + key + '.title')}</h3>
            <p>{t('home.discoveryGuide.' + key + '.text')}</p>
          </DetailCard>
        ))}
      </SupportGrid>
      <Action calendar href={consultationLink}>
        {t('siteLayout.bookADiscoveryCall')}
      </Action>
    </ContentSection>
  );
};
