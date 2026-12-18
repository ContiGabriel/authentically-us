import { useBookingConfigQuery } from '../queries/bookingQueries';
import { routePaths } from '../routes/routePaths';
import { sessionOptions } from '../site.js';
import { PolicyContent } from '../theme/contentStyles';
import { Link } from '@tanstack/react-router';
import { Trans, useTranslation } from 'react-i18next';

export const Accessibility = () => {
  const { t } = useTranslation();
  return (
    <PolicyContent>
      <p>{t('policies.authenticallyUsCicAimsToMake')}</p>
      <h2>{t('policies.visitingTheCoachHouse')}</h2>
      <p>{t('policies.allocatedParkingIsAvailableDirectlyOutside')}</p>
      <p>{t('policies.thePremisesAreUsuallyQuietWith')}</p>
      <h2>{t('policies.accessibilityContact')}</h2>
      <p>
        <Trans
          components={{
            email: <a href="mailto:sarah@authenticallyus.org" />,
            phone: <a href="tel:+447761368664" />,
          }}
          i18nKey="policies.accessibilitySupport"
        />
      </p>
    </PolicyContent>
  );
};

export const Privacy = () => {
  const { t } = useTranslation();
  return (
    <PolicyContent>
      <p>{t('policies.authenticallyUsCicSPrivacyPolicy')}</p>
      <h2>{t('policies.contactDetailsAndSessionRecords')}</h2>
      <p>{t('policies.theTeamUsesContactDetailsTo')}</p>
      <p>{t('policies.clientNotesAreAnonymisedAndHeld')}</p>
      <h2>{t('policies.artworkAndPhotographs')}</h2>
      <p>{t('policies.youCanKeepDrawingsFromYour')}</p>
      <h2>{t('policies.retention')}</h2>
      <p>{t('policies.personalDetailsAndSessionNotesAre')}</p>
      <h2>{t('policies.yourChoices')}</h2>
      <p>{t('policies.youCanRequestAccessCorrectionsOr')}</p>
      <h2>{t('policies.exceptionsToConfidentiality')}</h2>
      <p>{t('policies.yourGpHasClinicalResponsibilityFor')}</p>
      <h2>{t('policies.complaints')}</h2>
      <p>
        <Trans
          components={{
            ico: <a href="https://ico.org.uk/make-a-complaint/" />,
            practice: <Link to={routePaths.contact} />,
          }}
          i18nKey="policies.privacyComplaints"
        />
      </p>
    </PolicyContent>
  );
};

export const Terms = () => {
  const config = useBookingConfigQuery();
  const { t } = useTranslation();
  return (
    <PolicyContent>
      <p>{t('policies.authenticallyUsCicIsACommunity')}</p>
      <h2>{t('policies.servicesAndBookings')}</h2>
      <p>{t('policies.servicesIncludePsychotherapyGroupCounsellingAnd')}</p>
      <p>
        <Trans
          components={{
            cliniko: (
              <Link
                to={config.data?.bookingEnabled ? routePaths.discoveryCall : routePaths.contact}
              />
            ),
          }}
          i18nKey="policies.onlineBookingPolicy"
        />
      </p>
      <h2>{t('policies.feesAndPayments')}</h2>
      <ul>
        {sessionOptions.map(({ duration, fee, name, text }) => (
          <li key={name}>
            <strong>
              {t(name)} · {fee} {' ' + t('policies.perSession')}
            </strong>{' '}
            {t(duration)}. {t(text)}
          </li>
        ))}
      </ul>
      <p>{t('policies.contactThePracticeAboutPaymentOptions')}</p>
      <h2>{t('policies.cancellationsAndRefunds')}</h2>
      <p>{t('policies.giveMoreThan24HoursNotice')}</p>
      <h2>{t('policies.confidentialityAndConduct')}</h2>
      <p>{t('policies.sessionsAreConfidentialUnderTheApplicable')}</p>
      <h2>{t('policies.materialsAndGoverningLaw')}</h2>
      <p>{t('policies.authenticallyUsCicOwnsItsLogo')}</p>
      <p>
        <Trans
          components={{ contact: <Link to={routePaths.contact} /> }}
          i18nKey="policies.termsContact"
        />
      </p>
    </PolicyContent>
  );
};
