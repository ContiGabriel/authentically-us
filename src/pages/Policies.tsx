import { useBookingConfigQuery } from '../queries/bookingQueries';
import { useBusinessDetails } from '../queries/businessQueries';
import { routePaths } from '../routes/routePaths';
import { emailHref, telephoneHref } from '../services/businessDetails';
import { sessionOptions } from '../site.js';
import { PolicyContent } from '../theme/contentStyles';
import { Link } from '@tanstack/react-router';
import { Trans, useTranslation } from 'react-i18next';

export const Accessibility = () => {
  const { t } = useTranslation();
  const details = useBusinessDetails();
  return (
    <PolicyContent>
      <p>{t('policies.authenticallyUsCicAimsToMake', { name: details.name })}</p>
      <h2>{t('policies.visitingTheCoachHouse')}</h2>
      <p>{t('policies.allocatedParkingIsAvailableDirectlyOutside')}</p>
      <p>{t('policies.thePremisesAreUsuallyQuietWith')}</p>
      <h2>{t('policies.accessibilityContact')}</h2>
      <p>
        <Trans
          components={{
            email: <a href={emailHref(details.accessibilityEmail)} />,
            phone: <a href={telephoneHref(details.accessibilityPhone)} />,
          }}
          i18nKey="policies.accessibilitySupport"
          values={{
            email: details.accessibilityEmail,
            name: details.accessibilityName,
            phone: details.accessibilityPhone,
          }}
        />
      </p>
    </PolicyContent>
  );
};

export const Privacy = ({ inDialog = false }: { inDialog?: boolean }) => {
  const { t } = useTranslation();
  const details = useBusinessDetails();
  return (
    <PolicyContent>
      <p>{t('policies.authenticallyUsCicSPrivacyPolicy', { name: details.name })}</p>
      <h2>{t('policies.contactDetailsAndSessionRecords')}</h2>
      <p>{t('policies.theTeamUsesContactDetailsTo')}</p>
      <p>{t('policies.clientNotesAreAnonymisedAndHeld')}</p>
      <h2>{t('policies.artworkAndPhotographs')}</h2>
      <p>{t('policies.youCanKeepDrawingsFromYour')}</p>
      <h2>{t('policies.retention')}</h2>
      <p>{t('policies.personalDetailsAndSessionNotesAre')}</p>
      <h2>{t('cookiePreferences.title')}</h2>
      <p>{t('cookiePreferences.privacyDetails')}</p>
      <p>{t('cookiePreferences.externalPrivacyDetails')}</p>
      <p>
        <Trans
          components={{
            google: (
              <a
                href="https://policies.google.com/privacy?hl=en-GB"
                rel="noopener noreferrer"
                target="_blank"
              />
            ),
            psychology: (
              <a
                href="https://docs.psychologytoday.com/directory/privacy-policy/en/latest"
                rel="noopener noreferrer"
                target="_blank"
              />
            ),
          }}
          i18nKey="cookiePreferences.providerPolicies"
        />
      </p>
      <h2>{t('policies.yourChoices')}</h2>
      <p>{t('policies.youCanRequestAccessCorrectionsOr')}</p>
      <h2>{t('policies.exceptionsToConfidentiality')}</h2>
      <p>{t('policies.yourGpHasClinicalResponsibilityFor')}</p>
      <h2>{t('policies.complaints')}</h2>
      <p>
        <Trans
          components={{
            ico: (
              <a
                href="https://ico.org.uk/make-a-complaint/"
                target={inDialog ? '_blank' : undefined}
                rel={inDialog ? 'noopener noreferrer' : undefined}
              />
            ),
            practice: (
              <Link
                to={routePaths.contact}
                target={inDialog ? '_blank' : undefined}
                rel={inDialog ? 'noopener noreferrer' : undefined}
              />
            ),
          }}
          i18nKey="policies.privacyComplaints"
          values={{ name: details.name }}
        />
      </p>
    </PolicyContent>
  );
};

export const Terms = () => {
  const config = useBookingConfigQuery();
  const { t } = useTranslation();
  const details = useBusinessDetails();
  return (
    <PolicyContent>
      <p>
        {t('policies.authenticallyUsCicIsACommunity', {
          companyNumber: details.companyNumber,
          name: details.name,
        })}
      </p>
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
      <p>{t('policies.authenticallyUsCicOwnsItsLogo', { name: details.name })}</p>
      <p>
        <Trans
          components={{ contact: <Link to={routePaths.contact} /> }}
          i18nKey="policies.termsContact"
          values={{ name: details.name }}
        />
      </p>
    </PolicyContent>
  );
};
