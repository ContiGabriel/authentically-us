import {
  accessManagementIssues,
  bookingReviewIssues,
  bookingSetupIssues,
  businessIssues,
  clinikoIssues,
  invitationManagementIssues,
  resetManagementIssues,
} from './adminTroubleshooting.ts';
import { administrators, type HelpTopic } from './helpTypes.ts';

export const adminHelp: HelpTopic[] = [
  {
    category: 'management',
    id: 'management',
    issues: invitationManagementIssues,
    keywords: 'add new user register email invitation student placement start target account',
    note: 'Cliniko must be connected before practitioners can be invited.',
    roles: administrators,
    steps: [
      'Open Practitioners and select Invite practitioner.',
      'Choose the practitioner from Cliniko. Check the work email fetched from their Cliniko account, or enter their verified work email if it could not be found.',
      'Choose the account type. For a student, enter their placement start date and optional target hours.',
      'Enter your own password and a fresh authenticator code. Create the invitation and share the generated link privately with the intended practitioner. It is valid for one hour.',
      'Check the account list for its status. Invite pending becomes Active when the practitioner completes registration.',
    ],
    summary: 'Link a Cliniko practitioner, choose their account type and share an invitation.',
    title: 'Invite a practitioner or student',
  },
  {
    category: 'management',
    id: 'manage-access',
    issues: accessManagementIssues,
    keywords: 'suspend disable restore delete remove admin role permissions three dots',
    note: 'You cannot suspend, delete or remove your own administrator access. Deleting portal access preserves the Cliniko profile and existing audit records.',
    roles: administrators,
    steps: [
      'Open Practitioners and find the account you need to manage. The three-dot menu contains its account actions.',
      'Choose Suspend access to temporarily prevent sign-in, or Restore access to reactivate a suspended account.',
      'For a normal practitioner, use Make admin to grant full administrator access or Remove admin access to revoke that permission.',
      'Use Delete account only when the person no longer needs portal access. Each change requires your own password and a fresh authenticator code. Read the confirmation before proceeding.',
    ],
    summary: 'Suspend, restore or delete accounts and grant or remove administrator access.',
    title: 'Manage practitioner access and permissions',
  },
  {
    category: 'management',
    id: 'reset-access',
    issues: resetManagementIssues,
    keywords: 'password recovery reset authenticator MFA lost phone link security code',
    note: 'If both sign-in factors are unavailable, resolve the account holder’s identity with the practice before taking further action.',
    roles: administrators,
    steps: [
      'Open Practitioners, find the active account and open its three-dot menu.',
      'Choose Reset password if the practitioner still has their authenticator, or Reset authenticator if they know their current password.',
      'Enter your own password and a fresh authenticator code, then select Generate reset link. Share the link privately with the verified account holder.',
      'Ask them to complete the reset within 30 minutes. A newly generated link replaces the previous one.',
    ],
    summary: 'Generate a secure recovery link when a practitioner needs help signing in.',
    title: 'Reset a practitioner’s password or authenticator',
  },
  {
    category: 'management',
    id: 'booking-review',
    issues: bookingReviewIssues,
    keywords: 'booking failed uncertain duplicate appointment reference cliniko reconcile',
    roles: ['admin'],
    steps: [
      'Open Contact inbox and look for Discovery calls needing review.',
      'Use the booking reference to check the relevant patient and appointment in Cliniko.',
      'Resolve any missing or duplicate records before contacting the client or booking another appointment.',
      'When the booking is resolved, select Mark reviewed and confirm the review.',
    ],
    summary: 'Investigate bookings whose confirmation could not be completed automatically.',
    title: 'Resolve discovery bookings needing review',
  },
  {
    category: 'settings',
    id: 'business',
    issues: businessIssues,
    keywords:
      'settings email telephone phone address opening hours company number google review footer',
    roles: administrators,
    steps: [
      'Open Settings → Business details in the portal menu.',
      'Edit the relevant fields, including the contact email, telephone, address, opening hours and accessibility contact details.',
      'Select Save business details, verify with your own password and a fresh authenticator code, and check the saved confirmation.',
      'Review the public website to confirm the updated details are correct. If another administrator saved details while you were editing, reload the latest settings before making changes again.',
    ],
    summary:
      'Maintain the practice address, contact details, opening hours and other public information.',
    title: 'Update business and contact details',
  },
  {
    category: 'settings',
    id: 'retention',
    issues: [
      {
        id: 'retention-conflict',
        steps: [
          'Select Reload settings to see the latest saved policy.',
          'Confirm the current retention period with the practice and submit the new value only if it is still required.',
        ],
        title: 'Retention settings have changed. Reload settings before saving again.',
      },
      {
        id: 'retention-missing',
        steps: [
          'Check the saved retention period and the date the message was marked handled.',
          'Expired handled messages are permanently removed from the portal. Review the practice email account for previous correspondence if it is needed.',
        ],
        title: 'An older handled message is missing from the inbox',
      },
      {
        id: 'retention-failed',
        steps: [
          'Refresh the settings page and check whether the chosen policy was saved.',
          'Sign in again with administrator access if prompted. Contact the administrator managing the website if the error continues.',
        ],
        title: 'Could not complete the contact retention request',
      },
    ],
    keywords:
      'data retention handled messages contact inbox delete purge keep indefinitely days automatic cleanup',
    roles: administrators,
    steps: [
      'Open Settings → Data retention. Handled contact messages are kept indefinitely unless automatic deletion is enabled.',
      'Enable Automatically delete handled messages and enter the number of days to keep each enquiry after it was marked handled.',
      'Select Save retention settings and read the confirmation. Verify with your own password and a fresh authenticator code. Existing expired messages are deleted when the policy is saved.',
      'The website automatically removes expired handled enquiries each hour. Messages awaiting a reply remain available. Turn the switch off and save to stop future automatic deletion.',
    ],
    summary: 'Choose how long completed contact enquiries remain available in the inbox history.',
    title: 'Manage contact message retention',
  },
  {
    category: 'settings',
    id: 'cliniko',
    issues: clinikoIssues,
    keywords: 'API key setup first launch connect test integration configuration missing disabled',
    note: 'Keep the API key private. Removing the saved key or resetting the configuration disables Cliniko-dependent features.',
    roles: administrators,
    steps: [
      'Open Settings → Cliniko. In Cliniko, go to My info → API keys and create a key for the website.',
      'Select Add API key and paste the complete key, including the region suffix. Enter the Cliniko practice address if you want a shortcut to Cliniko.',
      'Select Test connection. Fix any errors shown before continuing.',
      'If you want to enable online discovery calls, complete the discovery call configuration. Otherwise, leave the booking switch off.',
      'Select Test configuration and then Save settings or Save and activate. Complete the password and authenticator confirmation requested by the website.',
    ],
    summary:
      'Set up and test the practice connection so appointments and practitioner accounts can be used.',
    title: 'Connect Cliniko to the website',
  },
  {
    category: 'settings',
    id: 'booking-setup',
    issues: bookingSetupIssues,
    keywords:
      'booking settings discovery call availability appointment type 15 minutes 10 admin confirmation cancellation enable disable',
    roles: administrators,
    steps: [
      'Open Settings → Cliniko and expand How to prepare Cliniko for discovery calls for the Cliniko-side setup instructions.',
      'In Cliniko, enable the selected business, discovery practitioner and appointment type for online bookings. Set working hours and booking limits.',
      'Set the appointment type duration to the call plus administration time. For example, a 15-minute call and 10 minutes of administration need 25 minutes in the diary.',
      'Configure a confirmation email containing the date, time, contact details and cancellation link. Keep the communication practice-wide if the assigned practitioner should remain private.',
      'On the website, test the connection, switch on Enable online discovery call booking, then select the business, practitioner, appointment type and call/admin minutes.',
      'Select Test configuration, then Save and activate. To stop online booking later, select Disable discovery calls and confirm with your password and a fresh authenticator code.',
    ],
    summary:
      'Choose the discovery diary, reserve administration time and prepare client confirmations.',
    title: 'Configure online discovery call booking',
  },
];
