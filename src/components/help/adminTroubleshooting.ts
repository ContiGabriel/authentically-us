import type { HelpIssue } from './helpTypes';

export const invitationManagementIssues: HelpIssue[] = [
  {
    id: 'practitioner-list',
    keywords:
      'choose an active Cliniko practitioner could not load options invitation list no practitioner',
    steps: [
      'Check the person exists and is active in Cliniko. The website connects a portal account to that existing practitioner record.',
      'Verify Settings → Cliniko has a saved, working connection. Test the connection and reload Practitioners.',
      'If they are already listed in Practitioner accounts, use the existing account rather than inviting them again.',
    ],
    title: 'The Cliniko practitioner list is empty or the practitioner is missing',
  },
  {
    id: 'email-unavailable',
    keywords: 'work email not autofilled lookup unavailable email address verified work email',
    steps: [
      'Select the Cliniko practitioner and wait for their email lookup to finish.',
      'If Cliniko cannot return an email, verify their work address independently and enter it manually.',
      'Check the email before generating the private invitation. This is the email they will use to sign in.',
    ],
    title: 'Email unavailable from Cliniko',
  },
  {
    id: 'already-invited',
    keywords:
      'this email is already assigned to an account duplicate invite pending resend expired invitation',
    steps: [
      'Check the existing Practitioner accounts list for the selected practitioner and email.',
      'For an Invite pending account, create a new invitation using the correct details. The old invitation becomes invalid. For an Active account, use the reset options if recovery is needed.',
      'If the account is suspended, restore access when authorised. An email must belong to only one portal account.',
    ],
    title: 'This practitioner already has an account or is suspended',
  },
  {
    id: 'placement-fields',
    keywords:
      'invitation validation student placement start target hours invalid email account type',
    steps: [
      'Select an active Cliniko practitioner, a valid work email and the correct account type.',
      'Student accounts require a valid placement start date. If setting a target, enter the agreed positive number of hours.',
      'Review the details before generating the invitation. If an already active account has the wrong role or placement details, contact the website administrator to arrange a correction while preserving records.',
    ],
    title: 'Check the email, role and placement details',
  },
];

export const accessManagementIssues: HelpIssue[] = [
  {
    id: 'own-account',
    keywords: 'self own account admin role suspend delete security disabled unavailable action',
    steps: [
      'Another authorised administrator must manage these changes if they are needed.',
      'Before removing access from another administrator, ensure the practice still has an administrator who can manage accounts.',
      'Your own authenticator reset must also be issued by another administrator.',
    ],
    title: 'You cannot remove admin access, suspend, or delete your own account',
  },
  {
    id: 'admin-role',
    keywords: 'make admin missing student invite pending suspended permission administrator',
    steps: [
      'Check that the account type is regular practitioner, the person has completed enrolment and their access is active.',
      'Open their three-dot menu and choose Make admin. Verify the person needs full administration permissions before confirming.',
      'Students are not eligible for administrator access. If the account type is incorrect, consult the website administrator about a correction.',
    ],
    title: 'Admin access can only be granted to an active regular practitioner',
  },
  {
    id: 'suspended-account',
    keywords: 'restore access blocked suspended login disabled inactive sign in failed',
    steps: [
      'Confirm the practitioner’s account status in the account list and check with the practice whether suspension should be lifted.',
      'Use Restore access when authorised. The practitioner can then sign in with their existing credentials if their password and authenticator are still valid.',
      'If they need recovery after restoration, use the appropriate reset action.',
    ],
    title: 'A suspended practitioner cannot sign in',
  },
  {
    id: 'deletion',
    keywords:
      'delete account permanent data audit placement supervision Cliniko profile restore access',
    steps: [
      'Review the confirmation carefully. Deleting the portal account removes website access while existing Cliniko and audit records are preserved.',
      'Use Suspend access if the person may need to return or their access is only temporarily restricted.',
      'For a person whose account was deleted, check the practice records and consult an administrator before creating another invitation.',
    ],
    title: 'What happens when I delete a practitioner account?',
  },
];

export const resetManagementIssues: HelpIssue[] = [
  {
    id: 'reset-option-unavailable',
    keywords:
      'reset password missing reset authenticator disabled suspended invite pending ask another admin to reset your authenticator',
    steps: [
      'The reset options require an active registered account. For an account with Invite pending status, create a fresh invitation instead.',
      'Restore a suspended account only when authorised. Another administrator must issue your own authenticator reset.',
      'Confirm the account holder’s identity before issuing a private reset link.',
    ],
    title: 'Choose an active account with a password',
  },
  {
    id: 'reset-link-invalid',
    keywords: 'reset link no longer valid one time 30 minutes generate reset link',
    steps: [
      'Use the reset dialog to generate another link after verifying the recipient. Share only the latest link privately.',
      'Each reset link is valid for 30 minutes and can be used once. Generating a new one invalidates earlier links.',
      'For passwords the recipient must have their existing authenticator; for an authenticator reset they must have their current password.',
    ],
    title: 'A practitioner’s reset link has expired or been replaced',
  },
  {
    id: 'both-factors',
    keywords: 'forgot password lost phone no authenticator recovery both factors compromised',
    steps: [
      'Do not ask the person to send passwords, authenticator codes or setup keys. Follow the practice’s identity-verification procedure.',
      'If neither supported reset can be completed, contact the website maintainer for an authorised recovery procedure.',
      'Suspend access if the account is suspected to be compromised. Preserve the practitioner’s records while resolving access.',
    ],
    title: 'The account holder has lost both sign-in factors',
  },
];

export const bookingReviewIssues: HelpIssue[] = [
  {
    id: 'uncertain-booking',
    keywords:
      'booking needs review patient creation needs checking appointment needs checking uncertain confirmation booking reference failed',
    steps: [
      'Ask the client for the booking reference and selected time. Avoid creating another appointment until the first booking has been checked.',
      'Open Discovery calls needing review in Contact inbox. Match the reference, then check the displayed patient or appointment ID if present.',
      'In Cliniko check the patient record, appointment time, type, business, practitioner, cancellation status and website booking reference in the appointment notes.',
      'Resolve any missing appointment or duplicate with the client and confirm the final arrangement. Mark reviewed only once the actual booking state is known.',
    ],
    title: 'We could not confirm your booking. Please contact the practice before trying again.',
  },
  {
    id: 'replacement-pending',
    keywords:
      'duplicate multiple existing discovery calls replacement pending old appointments cancel earlier override',
    steps: [
      'Check the new appointment and all earlier upcoming discovery calls for the same client in Cliniko.',
      'Confirm which appointment the client intends to keep. Resolve earlier duplicates using the practice’s normal cancellation procedure.',
      'Make sure there is one agreed future discovery call and the client has accurate confirmation before marking the review complete.',
    ],
    title:
      'Replacement confirmed. Check for earlier discovery calls that still need to be cancelled.',
  },
  {
    id: 'review-hold',
    keywords:
      'booking busy mark reviewed releases hold pending awaiting confirmation unavailable slot',
    steps: [
      'Wait briefly if a booking is being processed, then refresh Contact inbox.',
      'An unresolved booking may hold the time to prevent duplicate reservations. Check the relevant patient and appointment before releasing it.',
      'After resolving any duplicates or conflicts, choose Mark reviewed and Confirm review. The review then releases the website hold.',
    ],
    title: 'A booking is being processed or the website is holding a time',
  },
];

export const businessIssues: HelpIssue[] = [
  {
    id: 'details-invalid',
    keywords:
      'invalid fields telephone email address google review link save business details disabled',
    steps: [
      'Check required business and contact information is complete. Use valid telephone numbers and email addresses and an approved Google review URL.',
      'Check the character limits shown by the form. Keep the opening hours clear and readable, using separate lines if appropriate.',
      'Select Save business details and verify the confirmation before checking the public website.',
    ],
    title: 'Check the business details, telephone numbers, email addresses and Google review link',
  },
  {
    id: 'details-changed',
    keywords:
      '409 conflict stale settings another administrator reload latest details unsaved changes',
    steps: [
      'Another administrator has saved updated details while you were editing. Use Reload settings to retrieve their changes.',
      'Review the current information and reapply only the intended edits. Save again.',
      'If the save could not be completed, verify the currently saved information before repeating it.',
    ],
    title: 'Business details have changed. Reload settings before saving again.',
  },
  {
    id: 'public-details-stale',
    keywords: 'website footer contact details not updated cache settings map address PDF report',
    steps: [
      'Check the settings page displayed a successful save and that no unsaved changes remain.',
      'Reload the public contact or location page and check the footer. The information can take a short time to refresh in an already open tab.',
      'If a previously downloaded placement report has old details, download a new report. If saved settings remain incorrect, ask the website maintainer to investigate.',
    ],
    title: 'The website still shows the old contact details or opening hours',
  },
];

export const clinikoIssues: HelpIssue[] = [
  {
    id: 'api-rejected',
    keywords:
      '401 authentication invalid API key rejected connection failed an API key is required region suffix',
    steps: [
      'In Cliniko My info → API keys, check the key is active. Copy the complete key including its region suffix, without extra spaces.',
      'Use Add API key or Change API key on the website and select Test connection.',
      'If the key is no longer available or was revoked, create an appropriate new key in Cliniko. Test and save it securely. Do not send the key through email or support messages.',
    ],
    title: 'Cliniko rejected the API key',
  },
  {
    id: 'api-permissions',
    keywords:
      '403 forbidden could not load Cliniko options API permission connection failed business practitioner types',
    steps: [
      'Check that the key was created by a suitably authorised Cliniko user and can access the practice records required by the connection.',
      'Ask the Cliniko administrator to verify the account’s permissions. Use an authorised key with the access needed for the website.',
      'Retest the connection and check that the businesses, practitioners and appointment types can be loaded.',
    ],
    title: 'The API key does not have the required permissions',
  },
  {
    id: 'connection-unavailable',
    keywords:
      'clinic connection failed availability 502 503 timeout network error could not complete the Cliniko settings request',
    steps: [
      'Check whether Cliniko itself is accessible and that the API key is still valid. Retry Test connection once after a short wait.',
      'If the connection works but names or choices are unavailable, wait for saved options to load, then retest.',
      'For persistent failures, contact the website maintainer with the exact failed check and time. They can check server configuration, database connectivity and encryption settings.',
    ],
    title: 'Could not complete the Cliniko check or load Cliniko options',
  },
  {
    id: 'save-disabled',
    keywords:
      'complete a successful connection and configuration check before saving add an API key and test the connection greyed out',
    steps: [
      'Add or select the saved API key and select Test connection. Discovery calls can only be enabled after a successful connection check.',
      'Complete the desired settings. Select Test configuration and correct every failed check.',
      'Repeat the test after changing a field. A successful test enables Save settings or Save and activate.',
    ],
    title: 'Save settings or Enable online discovery call booking is disabled',
  },
  {
    id: 'confirmation-failed',
    keywords:
      'cliniko save authentication 403 enter your password and authenticator code too many attempts',
    steps: [
      'Enter the password for the currently signed-in administrator and a fresh code from that account’s authenticator entry.',
      'Wait for the next code if you used the previous one to sign in or confirm another setting. If too many attempts are reported, wait up to 15 minutes.',
      'If you cannot confirm the change, use the appropriate account recovery procedure or ask another administrator for assistance.',
    ],
    title: 'Check your password and use a fresh authenticator code',
  },
  {
    id: 'settings-changed',
    keywords:
      'settings are busy or have changed try again 409 concurrent update revision pending booking reviews outstanding',
    steps: [
      'Reload the Cliniko settings page and review the saved configuration. Another administrator may have made a change.',
      'If outstanding booking reviews prevent the change, resolve them in Contact inbox before editing the booking assignment.',
      'Reapply your changes, test the configuration and save with a fresh authenticator code.',
    ],
    title: 'Settings have changed. Reload this page.',
  },
  {
    id: 'disconnect',
    keywords: 'remove key clear all settings disable discovery calls revoke reset already removed',
    steps: [
      'Use Change API key to replace a key. Test and save the new connection.',
      'Use Remove API key to disconnect Cliniko while retaining other saved configuration, or Clear all settings to return the configuration to its initial state. Review the confirmation and authenticate.',
      'To stop public discovery booking while keeping other Cliniko features, use Disable discovery calls. Existing appointments remain in Cliniko.',
      'Revoke an obsolete key separately in Cliniko if it should no longer work there.',
    ],
    title: 'Change, remove or clear the Cliniko API key and settings',
  },
  {
    id: 'practice-address',
    keywords:
      'invalid URL Cliniko practice address optional bookings suffix open cliniko link not working',
    steps: [
      'Use the HTTPS address of your practice on cliniko.com, such as https://yourpractice.uk3.cliniko.com. The website handles the bookings suffix.',
      'Check that selected businesses, practitioners and appointment types still exist and that call and administration minutes are valid.',
      'The optional URL controls the Open Cliniko shortcut. Leaving it blank does not prevent a valid API connection.',
    ],
    title: 'Check the API key, selections, URL and appointment durations',
  },
];

export const bookingSetupIssues: HelpIssue[] = [
  {
    id: 'invalid-assignment',
    keywords:
      'choose a business practitioner and appointment type from the lists assign practitioner enable online bookings visibility',
    steps: [
      'In Cliniko, ensure the dedicated discovery call practitioner is active and assigned to the chosen business and appointment type.',
      'Enable online booking visibility for all three records. On the website, test the connection again to refresh the lists and select the intended records.',
      'Select Test configuration and review the assignment and visibility checks before saving.',
    ],
    title: 'Discovery call assignment or online booking visibility check failed',
  },
  {
    id: 'duration-mismatch',
    keywords:
      'selected type must be an individual non-prepaid appointment reserving minutes Cliniko currently reserves 15 10 25',
    steps: [
      'In Cliniko Settings → Appointment types, open the dedicated discovery call type. It must be an individual appointment without prepayment.',
      'Set its duration to the total of call minutes and administration minutes entered on the website. A 15-minute call plus 10 minutes for administration requires 25 minutes.',
      'Retest and save the website configuration. This ensures the reserved diary time covers the full appointment.',
    ],
    title: 'Appointment duration check failed',
  },
  {
    id: 'no-availability',
    keywords:
      'availability warning no dates date picker no slots booking notice horizon working hours online booking limit only two times',
    steps: [
      'Check the shared discovery practitioner’s working hours, assigned business, appointment type, existing bookings and unavailable time blocks in Cliniko.',
      'Check the minimum advance notice and maximum booking horizon under Cliniko online booking settings.',
      'If only a few times appear, check Max appointments per day segment. Unlimited allows all available times to be returned. This practice-wide setting affects other online bookings, too.',
      'Retest configuration after any necessary authorised changes. A warning about zero times may also mean the diary is genuinely full.',
    ],
    title: 'No available times in the next seven days',
  },
  {
    id: 'confirmation-email',
    keywords:
      'confirmation email check failed no email cancellation link reminder practitioner name confidentiality',
    steps: [
      'In Cliniko Settings → Appointment confirmations, create or choose a template containing the date and time, instructions for the call, practice contact details and the cancellation link placeholder.',
      'Assign the confirmation template to the discovery call appointment type. Use generic practice details in confirmations and reminders when the assigned practitioner should remain private.',
      'Retest the configuration. Review the actual message template because the connection check only checks that a template is assigned.',
    ],
    title: 'Assign a booking confirmation email template in Cliniko',
  },
  {
    id: 'booking-disabled',
    keywords:
      'discovery call booking is currently unavailable please contact the practice disabled enable save and activate public booking button',
    steps: [
      'Check Settings → Cliniko shows a saved connection and Discovery call booking enabled. If disabled, turn it on after the connection succeeds.',
      'Check the assignment, duration, visibility and confirmation email settings. Test configuration and select Save and activate.',
      'Reload the public website and check that the booking button and available dates are visible. If it still fails, check Cliniko availability and report the failed checks.',
    ],
    title: 'Book a Discovery Call is missing or online booking is unavailable',
  },
];
