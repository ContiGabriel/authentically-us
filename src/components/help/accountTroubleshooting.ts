import type { HelpIssue } from './helpTypes';

export const invitationIssues: HelpIssue[] = [
  {
    id: 'expired-invite',
    keywords: 'invalid invitation link register enrol account setup invitation not working',
    steps: [
      'Invitation links expire after one hour. Ask a practice administrator to check whether your account already exists and send a new invitation if it is still pending.',
      'Open only the newest invitation. If you have already completed registration, go to Sign in instead.',
      'If the work email shown is wrong, stop and ask the administrator to correct it before completing setup.',
    ],
    title: 'My invitation has expired, been replaced or already been used',
  },
  {
    id: 'qr-code',
    keywords: 'authenticator QR manual entry camera setup key microsoft phone scan barcode',
    steps: [
      'In Microsoft Authenticator, add an Other account. If you cannot use your camera, choose manual entry and enter the setup key displayed on the registration screen.',
      'Use the new Authentically Us Practitioner entry for the six-digit code. A Microsoft work-account sign-in prompt is not the setup method for this portal.',
      'Keep the QR code and setup key private. If an administrator replaces your invitation, set up the new key and discard the previous unused entry.',
    ],
    title: 'I cannot scan the QR code or have only one device',
  },
  {
    id: 'enrolment-code',
    keywords:
      'check your invitation and authenticator code invalid registration verification enrol',
    steps: [
      'Check that the authenticator entry was created from the current invitation. Set your phone date and time to automatic, then wait for the code to refresh.',
      'Enter all six digits before the timer runs out, including any leading zero.',
      'If you used a replaced or expired invitation, request a new one and scan its new QR code.',
    ],
    title: 'Use the current six-digit code from the new practitioner entry',
  },
  {
    id: 'password-rules',
    keywords: 'enter a password between 13 and 128 characters password requirements invalid form',
    steps: [
      'Choose a password between 13 and 128 characters. Complete all required fields, including the six-digit authenticator code.',
      'If the browser suggests a saved password for another website, replace it with the unique password you intend to use here.',
      'If the page is still showing Loading, wait briefly. If the invitation cannot be loaded, ask the administrator to check its validity.',
    ],
    title: 'The password is rejected or the setup button is unavailable',
  },
];

export const signInIssues: HelpIssue[] = [
  {
    id: 'sign-in-failed',
    keywords:
      'sign-in failed check details invalid credentials email password authenticator account suspended login log in cant cannot',
    steps: [
      'Check the email address used for your invitation or administrator account and your current password. Check for accidental spaces and an incorrect saved password.',
      'Open the Authentically Us entry in your authenticator app and enter a fresh six-digit code.',
      'If the details are correct and you still cannot sign in, ask a practice administrator to check whether your account is active. A suspended account must be restored by an administrator.',
    ],
    title: 'We couldn’t sign you in',
  },
  {
    id: 'authenticator-code',
    keywords:
      'invalid OTP 2FA TOTP MFA invalid code time difference fresh six digit code already used',
    steps: [
      'Select the entry for this website and account. Check that the phone uses automatic date and time.',
      'A code changes approximately every 30 seconds and can only be used once. Wait for a new code after signing in, registering or confirming a sensitive change.',
      'If the app contains an old entry from a replaced invitation or reset, use the newest successfully configured entry. Ask a practice administrator for help if you no longer have the right entry.',
    ],
    title: 'My authenticator code keeps being rejected',
  },
  {
    id: 'too-many-attempts',
    keywords: 'too many attempts locked out blocked 429 rate limit retry after wait how long',
    steps: [
      'Stop trying to sign in for up to 15 minutes so the restriction can expire. Repeated attempts during this period will not help.',
      'While waiting, check your email, password, phone time and authenticator entry.',
      'Try once with a fresh code when the wait has passed. If the problem continues, contact the practice administrator.',
    ],
    title: 'Too many sign-in attempts. Please wait and try again.',
  },
  {
    id: 'forgot-password',
    keywords: 'reset password recovery password lost forgotten new password',
    steps: [
      'Ask your practice administrator for a password reset link. It is valid for 30 minutes and requires the existing authenticator entry.',
      'Open the newest link, enter a new password of 13–128 characters twice and enter a fresh authenticator code. Complete the reset.',
      'Return to Sign in using the new password and the next code from your authenticator. Other sessions will end.',
    ],
    title: 'I forgot my password',
  },
  {
    id: 'lost-authenticator',
    keywords: 'new device lost phone reset authenticator lost key code missing MFA 2FA',
    steps: [
      'Ask an administrator for an authenticator reset link. You will need your current password.',
      'Open the link within 30 minutes, enter the password and select Continue. Add the new authenticator entry, then enter its fresh code and save.',
      'After successful setup sign in using the new entry. Remove the old entry once the new one works.',
      'If you have lost both your password and the authenticator, contact the administrator directly so they can verify your identity and arrange recovery.',
    ],
    title: 'I lost my phone or authenticator entry',
  },
  {
    id: 'expired-reset',
    keywords: 'expired reset link replaced used invalid reset check your password and reset link',
    steps: [
      'Reset links expire after 30 minutes, can only be used once and are replaced when a new link is generated.',
      'Check that you opened the newest link. If it has expired or been used, ask the administrator for a new one.',
      'If your reset was successful, return to Sign in and use your updated credentials.',
    ],
    title: 'This reset link is no longer valid',
  },
  {
    id: 'reset-password-mismatch',
    keywords: 'confirm new password does not match password reset 13 128 characters',
    steps: [
      'Enter the same new password in both password fields. It must be between 13 and 128 characters.',
      'Use the code from your existing authenticator entry for a password reset. A password reset does not change your authenticator key.',
    ],
    title: 'The passwords must match',
  },
  {
    id: 'reset-factor-code',
    keywords:
      'authenticator reset failed factor reset code rejected check your password and reset link',
    steps: [
      'Enter your current password and select Continue. Scan the QR code displayed on the reset screen or enter its setup key manually.',
      'Use a fresh six-digit code from the new entry when saving the authenticator. The previous entry remains valid until the reset succeeds.',
      'If you reopened a replaced or expired reset link, ask the administrator for a new one.',
    ],
    title: 'Enter a fresh code from the new authenticator entry',
  },
  {
    id: 'sign-in-unavailable',
    keywords:
      'failed to fetch load failed networkerror online sign-in is unavailable please contact the practice 502 503 server',
    steps: [
      'Check your internet connection and confirm you are using the practice website. Try reloading the sign-in page once.',
      'If the website remains unavailable, contact the practice. Include the time and the exact error message without sharing your password, setup key or authenticator code.',
      'An administrator can check whether the account service, database or deployment is available.',
    ],
    title: 'Account access is unavailable or online sign-in is unavailable',
  },
];

export const navigationIssues: HelpIssue[] = [
  {
    id: 'session-expired',
    keywords:
      'session expired timeout sign in to continue staff sign-in required authentication session idle',
    steps: [
      'Sessions expire for security. Regular practitioner activity renews the practitioner session, while the primary administrator session lasts up to one hour.',
      'Sign in again with a fresh code. Check whether the last action you attempted was saved before repeating it.',
      'If this happens immediately or repeatedly, use the same browser and website address, allow the necessary session cookies and ask the administrator to check your account status.',
    ],
    title: 'I was signed out or asked to sign in again',
  },
  {
    id: 'missing-menu',
    keywords:
      'missing tab menu disabled unavailable regular practitioner students only admin required cliniko setup is required',
    steps: [
      'Check whether you are signed in as a student, practitioner or administrator. Your menu contains the sections your role can use.',
      'Cliniko-dependent features are only available after an administrator saves a valid connection. Placement approvals appear when students exist.',
      'If you recently received new permissions, reload your portal or sign in again. Ask an administrator to verify the account type and configuration if the section remains missing.',
    ],
    title: 'A portal section is missing or unavailable for my account type',
  },
  {
    id: 'portal-loading',
    keywords:
      'failed to fetch load failed could not complete the practitioner request blank page 502 503 retry refresh browser',
    steps: [
      'Check your connection and use Retry or Refresh where available. Wait for loading to finish before repeating an action.',
      'If a newly updated website opens with a blank page, reload the page once. If necessary try a private browser window and sign in again.',
      'If a save or booking was interrupted, verify the existing record before submitting again. Report repeated errors to a practice administrator using the page name, time and error wording.',
    ],
    title: 'A page is blank, keeps loading or shows a network error',
  },
  {
    id: 'difficult-to-read',
    keywords:
      'accessibility settings dark theme larger text reduce motion zoom mobile scrollbar keyboard',
    steps: [
      'Open Accessibility settings in the website header or mobile menu. Select a colour theme, Larger text or Reduce motion as needed.',
      'On a small screen use the section selector to move around the portal. Close the help drawer to return to your current page.',
      'On desktop, scroll the relevant content or the help panel independently. If a page still has unusual scrollbars or cannot be read, report the device, browser and page to the administrator.',
    ],
    title: 'Text is too small, the page is hard to read or the menu is hidden',
  },
  {
    id: 'attention-count',
    keywords:
      'badge pill needs attention count stale notification refresh supervision placement messages',
    steps: [
      'Each notification represents a particular type of work: unanswered messages, unassigned calls, past supervision awaiting confirmation, or students with placement hours to review.',
      'A placement count represents students needing review in the recent review period, rather than individual appointments.',
      'Open the section, wait for its records to load and check for changes made by colleagues. Refresh if the count has not updated.',
    ],
    title: 'The notification count is different from the number of records',
  },
];
