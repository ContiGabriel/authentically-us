import { Action } from '../../components/Action';
import { consultationLink } from '../../site.js';
import { useTranslation } from 'react-i18next';

export const Book = () => {
  const { t } = useTranslation();
  return <Action href={consultationLink}>{t('detailPages.bookAFreeConsultation')}</Action>;
};
