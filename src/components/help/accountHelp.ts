import { invitationIssues, navigationIssues, signInIssues } from './accountTroubleshooting.ts';
import { everyone, type HelpTopic } from './helpTypes.ts';

export const accountHelp: HelpTopic[] = [
  {
    category: 'account',
    id: 'getting-started',
    issues: invitationIssues,
    keywords: 'register enrol enrollment invitation QR scan MFA 2FA login first time',
    note: 'If an invitation has expired, ask your administrator for a new one. Keep your authenticator setup key private.',
    roles: ['student', 'practitioner', 'practitionerAdmin'],
    steps: [
      'Open the private invitation link sent by your practice administrator. It is valid for one hour.',
      'In Microsoft Authenticator, tap +, select Other account and scan the QR code shown on the registration page.',
      'Create a password of at least 13 characters. Enter the six-digit code from your new authenticator entry and complete registration.',
      'Open Sign in. Enter your invited email address, password and a fresh authenticator code. The website opens your own portal automatically.',
    ],
    summary: 'Accept an invitation, create your password and connect Microsoft Authenticator.',
    title: 'Set up your account and sign in',
  },
  {
    category: 'account',
    id: 'account-recovery',
    issues: signInIssues,
    keywords:
      'forgot password reset lost phone invalid code suspended locked too many attempts MFA 2FA',
    note: 'If your account is suspended or both sign-in factors are unavailable, contact the practice administrator. For the primary staff administrator account, contact the person responsible for the website configuration.',
    roles: everyone,
    steps: [
      'Check that you are using the email address associated with your account and the current six-digit code from the correct authenticator entry.',
      'If your code is rejected, check that your phone sets the date and time automatically. Wait for a fresh code and try again.',
      'Practitioners and students can ask a practice administrator for a password reset link. Open it within 30 minutes and use your existing authenticator code to set a new password.',
      'If you have lost access to your authenticator, ask an administrator for an authenticator reset link. You will need your current password to set up a new authenticator.',
    ],
    summary: 'Find out what to do if you cannot sign in or need to recover access.',
    title: 'Password and authenticator problems',
  },
  {
    category: 'account',
    id: 'portal-navigation',
    issues: navigationIssues,
    keywords: 'menu badge pill alerts attention dark mode accessibility mobile sign out',
    note: 'Some sections depend on your account type, Cliniko being configured or students being registered. Ask a practice administrator if a section you need is unavailable.',
    roles: everyone,
    steps: [
      'Use the portal menu on the left, or open the section selector on a smaller screen.',
      'A number beside a menu item shows work needing attention, such as unassigned discovery calls or supervision awaiting confirmation. Open that section to see the records.',
      'Use Help with this page to open instructions beside the screen you are using. Browse guides or search from the help panel. Open full help centre to read in the larger view.',
      'Open your account initials in the website header to return to your portal or sign out. Use Accessibility settings in the website navigation to adjust the theme and reading preferences.',
    ],
    summary:
      'Navigate your account, understand notification counts and adjust accessibility preferences.',
    title: 'Finding your way around the portal',
  },
];
