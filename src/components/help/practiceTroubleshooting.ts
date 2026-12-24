import type { HelpIssue } from './helpTypes';

export const appointmentIssues: HelpIssue[] = [
  {
    id: 'missing-appointments',
    keywords:
      'appointment not showing empty diary cancelled archived assigned wrong calendar next page',
    steps: [
      'Check your diary in Cliniko and confirm that the appointment is in the future, assigned to your own practitioner record and neither cancelled nor archived.',
      'Use Next page if there are more appointments. Students cannot see discovery calls in their appointment list.',
      'If the diary is correct but the portal does not update after refreshing, ask an administrator to check your Cliniko practitioner link and connection.',
    ],
    title: 'No upcoming appointments or a booking is missing',
  },
  {
    id: 'room-unavailable',
    keywords: 'room location business missing appointment start end times clinic',
    steps: [
      'Open the original appointment in Cliniko and check its business, practitioner and time.',
      'Make any required correction in Cliniko. The portal displays the clinic or room from the business attached to the appointment and uses UK local time.',
      'Refresh the portal. If the location remains unavailable, ask an administrator to check access to the corresponding Cliniko business.',
    ],
    title: 'Location unavailable, wrong business or incorrect appointment time',
  },
  {
    id: 'appointment-load',
    keywords: 'cliniko setup is required failed to fetch diary missing no appointments loading',
    steps: [
      'Reload the Appointments page and check whether Cliniko itself is accessible.',
      'If other practitioners are also affected, ask an administrator to test the Cliniko connection in Settings.',
      'If only your appointments are affected, ask the administrator to verify your linked practitioner record. Use the actual Cliniko diary to check your next appointment while the issue is investigated.',
    ],
    title: 'Could not complete the practitioner request',
  },
];

export const placementIssues: HelpIssue[] = [
  {
    id: 'no-approved-hours',
    keywords: 'placement zero missing hours 0 min unapproved no approved sessions report',
    steps: [
      'Check the From and To dates and select Apply dates. The overall approved total includes all approved placement hours, even outside the chosen report period.',
      'Ask a practitioner to check that the session belongs to your Cliniko diary, took place after your placement start and has been reviewed as attended.',
      'Cancelled, future, missed or discovery call appointments are excluded. If a session is eligible but unapproved, ask a practitioner to approve it.',
    ],
    title: 'No approved hours in this period',
  },
  {
    id: 'placement-date-range',
    keywords:
      'choose a date range of up to one year invalid date picker from to future date report',
    steps: [
      'Set From on or before To and use dates no later than today. The reporting period must be at most 366 days.',
      'If an earlier or later date is disabled, change the other date first so the new range is valid.',
      'For a longer placement history, download separate reports for successive periods without overlapping dates.',
    ],
    title: 'I cannot choose a date or Apply dates is disabled',
  },
  {
    id: 'placement-calculation',
    keywords: 'wrong minutes 50 minutes 60 one hour admin total target progress percentage',
    steps: [
      'Compare Approved placement total with Approved in selected period. A 50-minute session is credited as 60 minutes including administration.',
      'Check which sessions have been approved. Ask an administrator to investigate incorrect approvals or a missing or incorrect placement target.',
      'After a correction, refresh Placement hours and regenerate your report.',
    ],
    title: 'My approved total or placement target looks wrong',
  },
  {
    id: 'pdf-download',
    keywords: 'download pdf export report file placement certificate blank missing report',
    steps: [
      'Choose the correct date range and select Apply dates. Wait until the hours breakdown loads before selecting Download PDF.',
      'Check your browser downloads folder and permission to download files. If the download returned a sign-in error, sign in again and retry.',
      'If the PDF shows fewer hours than expected, verify the selected period and approved records. Ask a practitioner to review missing hours before downloading a fresh report.',
    ],
    title: 'The PDF will not download or contains the wrong hours',
  },
];

export const workIssues: HelpIssue[] = [
  {
    id: 'missing-work-hours',
    keywords: 'work hours total zero attendance missing hours no patient arrived clinic',
    steps: [
      'Check Needs review, This month and History. Open the appointment in Cliniko and confirm it belongs to you and has ended.',
      'Cancelled, missed and unfinished appointments are excluded from automatic import. Check discovery calls were assigned to the practitioner who handled the call.',
      'Use Refresh this month for recent appointments. Confirm the work entry before it contributes to your totals. Ask an administrator for help if an appointment was deleted before it could be captured.',
    ],
    title: 'No attended appointments in this period or work hours are missing',
  },
  {
    id: 'work-calculation',
    keywords: '50 minutes plus 10 total hours worked contact time admin minutes discovery duration',
    steps: [
      'Work hours includes both client contact and credited administration. A regular 50-minute session adds 10 minutes of administration.',
      'A discovery call uses the configured or recorded call and administration durations. Other appointment lengths are counted using their actual eligible duration.',
      'Select Review or View / edit to enter the actual contact and administration minutes, then Confirm worked. The original values and review history remain available.',
    ],
    title: 'Why have administration minutes been added?',
  },
  {
    id: 'work-sync',
    keywords:
      'cliniko could not be refreshed deleted appointment disconnected work hours sync pending',
    steps: [
      'Previously saved entries remain available for review during a Cliniko outage or when an appointment is deleted.',
      'The website automatically retries synchronisation. Use Refresh this month to check recent entries after the connection is restored.',
      'If the warning continues, ask an administrator to check the Cliniko connection. An appointment must be captured before it can be retained in the work log.',
    ],
    title: 'Cliniko could not be refreshed',
  },
  {
    id: 'work-review',
    keywords:
      'work hours entry has changed confirm worked not worked invalid contact admin minutes needs review correct',
    steps: [
      'Enter whole contact and administration minutes totalling between 1 and 1440 minutes. Use Not worked for an appointment you did not work.',
      'If the entry has changed, close the review dialog, open the entry again and use the latest saved values.',
      'Select View / edit to correct a confirmed or excluded entry. Its review history shows the original decision and subsequent corrections.',
    ],
    title: 'Cannot confirm or correct a work hours entry',
  },
  {
    id: 'work-manual',
    keywords:
      'manual entry reference already used choose valid work date activity duplicate add confirmed entry',
    steps: [
      'Check Needs review and History first to make sure the work has not already been recorded. Use Add manual entry for work missing from the log.',
      'Choose a date no later than today, select an activity and enter whole client contact and administration minutes. Use admin minutes for other work such as training or meetings.',
      'If a save is uncertain or the entry reference has already been used, check your saved records before adding another entry. Use View / edit to correct an existing manual entry or mark a duplicate as Not worked.',
    ],
    title: 'Cannot add manual work hours or a duplicate entry was recorded',
  },
  {
    id: 'work-report',
    keywords:
      'work hours report pdf download all time date range report could not be downloaded empty totals',
    steps: [
      'Select Download report and choose the correct From and To dates. Use All time if you need your complete confirmed history.',
      'Confirm any outstanding work entries before downloading. The PDF includes only confirmed hours within the selected dates, including manual entries.',
      'If the download fails, check that you are still signed in, then try again. Reports can be downloaded even when Cliniko is disconnected.',
    ],
    title: 'Work hours report is missing entries or could not be downloaded',
  },
];

export const supervisionIssues: HelpIssue[] = [
  {
    id: 'schedule-validation',
    keywords:
      'enter a supervisor start date and time repeat option enter a session duration between 1 and 480 minutes save schedule disabled valid telephone',
    steps: [
      'Enter the supervisor’s name, a valid first date and UK local time, a repeat option and a whole-number duration between 1 and 480 minutes.',
      'Telephone and contact details are optional. If supplied, telephone must contain a digit and have no more than 40 characters.',
      'Check the required fields and select Save schedule again after correcting them.',
    ],
    title: 'The supervision schedule or session duration is invalid',
  },
  {
    id: 'repeat-end',
    keywords:
      'weekly fortnightly every two weeks every four weeks repeat until invalid date missing occurrence',
    steps: [
      'Choose the desired frequency and a repeat end date on or after the first appointment, within one year.',
      'The schedule creates occurrences every 7, 14 or 28 days at the selected local time. The end date is inclusive if it falls on an occurrence.',
      'For a longer schedule, create another series starting after the final occurrence of the current one.',
    ],
    title: 'Choose a repeat end date within one year of the first appointment',
  },
  {
    id: 'overlapping-schedule',
    keywords: 'duplicate already exists supervision repeat overlap save failed duplicate schedule',
    steps: [
      'Check Upcoming, Needs confirmation and Confirmed for an existing appointment with that supervisor and date.',
      'If only one date needs changing, reschedule that entry. Otherwise choose a repeat start/end date that does not duplicate the existing series.',
      'If the save was interrupted, refresh the record first to see whether the series was created before attempting another save.',
    ],
    title: 'This schedule overlaps an appointment already recorded for this supervisor',
  },
  {
    id: 'past-attendance',
    keywords:
      'auto approve date in the past retrospective backdated attended all past sessions tickbox',
    steps: [
      'Create a schedule using the actual past dates. Tick I attended this session or I attended all past sessions in this schedule only when you can verify the attendance.',
      'When some past appointments were missed or moved, leave the option unchecked and confirm the attended entries individually under Needs confirmation.',
      'Future appointments are saved as upcoming and can be confirmed after they take place.',
    ],
    title: 'I need to record or confirm earlier supervision sessions',
  },
  {
    id: 'confirmation-disabled',
    keywords:
      'confirm attendance after the scheduled start time already confirmed locked appointment changed refresh the record',
    steps: [
      'Attendance becomes available after the scheduled time has passed. Use Needs confirmation for past unconfirmed appointments.',
      'Confirmed entries are locked for audit integrity. Use Reschedule on an unconfirmed record and choose a different date and time.',
      'If the appointment changed or was already confirmed in another tab, refresh the record and check its current status before attempting another action.',
      'If a confirmed entry is incorrect, contact the practice administrator about the audit correction. Keep the original record and avoid creating a false duplicate.',
    ],
    title: 'I cannot confirm or reschedule an appointment',
  },
  {
    id: 'audit-csv',
    keywords: 'confirmed history upcoming missing year audit export CSV spreadsheet records',
    steps: [
      'Choose Upcoming, Confirmed or Needs confirmation and expand the relevant year. The next appointment is displayed separately at the top.',
      'Select Audit CSV to download the supervision record, including date changes and attendance details. Open the downloaded CSV in a spreadsheet application.',
      'Check browser downloads or sign in again if the download is rejected. Contact the administrator if the saved record is still missing.',
    ],
    title: 'I cannot find a supervision session or download the audit CSV',
  },
];

export const discoveryIssues: HelpIssue[] = [
  {
    id: 'calendar-conflict',
    keywords: 'assign to me conflict busy practitioner unavailable booking block overlap',
    steps: [
      'Check the destination practitioner’s Cliniko diary for appointments or unavailable blocks covering the full discovery call and administration time.',
      'Choose a different available practitioner or arrange a new client time through the approved booking process.',
      'If the transfer succeeded but Cliniko reported a possible conflict, inspect the actual appointment and resolve the overlap before proceeding.',
    ],
    title: 'The destination calendar has an overlapping booking or unavailable block',
  },
  {
    id: 'assignment-changed',
    keywords:
      'assignment could not be confirmed refresh discovery calls before trying again cliniko settings changed discovery bookings busy unassign',
    steps: [
      'Refresh the Discovery calls list. Check the current practitioner, time and status before editing again.',
      'If the assignment could not be confirmed, check the actual appointment in Cliniko before trying another transfer. A previous request may already have taken effect.',
      'If the booking is being processed, wait briefly. If the problem persists or the website reports a booking review, ask the administrator to reconcile the booking.',
    ],
    title: 'The appointment changed in Cliniko. Refresh and try again.',
  },
  {
    id: 'history-locked',
    keywords:
      'past discovery calls cannot be reassigned or unassigned history cancelled missed past locked',
    steps: [
      'Check History and the appointment status in Cliniko. Past and cancelled calls cannot be reassigned or unassigned through the portal.',
      'For an inaccurate historical record, ask an administrator to check the original appointment and attendance records.',
      'Upcoming active calls can be assigned to an active regular practitioner or returned to the shared discovery diary.',
    ],
    title: 'This discovery call is no longer available to assign',
  },
  {
    id: 'practitioner-unavailable',
    keywords: 'practitioner not listed student inactive suspended assign practitioner unavailable',
    steps: [
      'Only active regular practitioners with portal accounts are available as assignment targets, excluding the shared discovery booking practitioner.',
      'Ask an administrator to check the person’s account type, registration and suspension status if they are missing.',
      'If the selected practitioner has an overlapping calendar entry, choose another available practitioner.',
    ],
    title: 'Choose an active regular practitioner',
  },
  {
    id: 'client-details',
    keywords: 'client details unavailable patient telephone notes contact assigned permission',
    steps: [
      'Confirm the call is assigned to you. Only the assigned practitioner can open the client’s contact details in the portal.',
      'Refresh the call after a transfer. If you are assigned but details are unavailable, check the patient record in Cliniko using your authorised access.',
      'Ask the administrator to investigate missing information. Keep client information in approved practice systems.',
    ],
    title: 'Call details are missing or only the assigned practitioner can view contact details',
  },
  {
    id: 'awaiting-confirmation',
    keywords:
      'resolve booking review before assigning it unconfirmed booking needs review held discovery call',
    steps: [
      'Ask the practice administrator to check the booking reference under Contact inbox → Discovery calls needing review.',
      'The administrator must verify and resolve the existing patient and appointment in Cliniko before marking the review complete.',
      'Refresh the discovery calls once the review has been resolved, then assign the call if it is still upcoming.',
    ],
    title: 'This booking is awaiting confirmation',
  },
];

export const inboxIssues: HelpIssue[] = [
  {
    id: 'email-link',
    keywords: 'reply email send failed delivery subject google workspace relay',
    steps: [
      'Check that the enquiry is assigned to you and is still awaiting a reply. Enter both a subject and a message.',
      'If the relay rejects the email, ask the administrator to check Google Workspace. If delivery is uncertain, check with the practice before sending again.',
      'Mark the message as handled after it has been dealt with and coordinate with colleagues to avoid duplicate replies.',
    ],
    title: 'Reply by email is missing or the email could not be sent',
  },
  {
    id: 'missing-message',
    keywords: 'there are no messages awaiting a reply handled resolved missing inbox contact form',
    steps: [
      'Open Handled to check whether a colleague has already dealt with the enquiry. Use the page controls to browse older handled messages.',
      'If an older enquiry is missing from the history, ask an administrator about the message retention period. Check the practice email account before asking the client to resend their enquiry.',
      'If the client reports that their contact form failed, ask them to check the page confirmation or contact the practice directly.',
    ],
    title: 'A message has disappeared or the inbox is empty',
  },
  {
    id: 'inbox-action-failed',
    keywords: 'invalid message ID staff sign-in required staff access is required network error',
    steps: [
      'Check the assignment in the message details. If the enquiry is unassigned, choose Assign to me. If a colleague owns it, agree who will reply before changing the assignment.',
      'Refresh the inbox if the assignment changed while you were reading. If a colleague has handled it, no further action is needed.',
      'If prompted, sign in again with an authorised practitioner or administrator account.',
      'If the issue persists, contact the administrator with the error wording and time. Avoid including the client’s message in general support emails.',
    ],
    title: 'Could not complete the staff request or a message cannot be marked handled',
  },
];

export const reviewIssues: HelpIssue[] = [
  {
    id: 'missing-student',
    keywords:
      'student account not found no students cliniko setup is required regular practitioner admin',
    steps: [
      'Confirm you are signed in as a regular practitioner or administrator and that Cliniko is connected.',
      'Ask an administrator to check the student’s portal account, invitation, active status and placement start date.',
      'Refresh the student overview after the account is corrected.',
    ],
    title: 'Approve placement hours is missing or the student is not listed',
  },
  {
    id: 'no-candidates',
    keywords:
      'hours awaiting review no candidate no appointments eligibility missing placement date range review hours',
    steps: [
      'Choose Review hours for the correct student and set the relevant date range, then select Apply dates. Use Next if more appointment pages exist.',
      'Check the appointment in Cliniko. It must be assigned to the student, completed on or after their placement start and neither archived, cancelled nor marked as not arrived.',
      'Discovery calls are excluded. Already approved sessions appear in Approved hours in this period instead of appointments to review.',
      'Only approve after verifying attendance and client contact, even when Cliniko supplies an eligible appointment.',
    ],
    title: 'No appointments to review on this page',
  },
  {
    id: 'approval-conflict',
    keywords:
      'appointment changed already approved discovery calls are not eligible for student placement hours approve as attended',
    steps: [
      'Refresh the student’s review and check whether another practitioner has approved the session or the Cliniko appointment has changed.',
      'Check the student, placement start, attendance and appointment status again before approving.',
      'An already approved appointment should not be approved twice. Check the approved list and ask an administrator if an existing approval is inaccurate.',
    ],
    title: 'This appointment is no longer eligible for approval',
  },
  {
    id: 'remove-approval',
    keywords: 'only admins can remove an approval undo mistake correct placement approved hours',
    steps: [
      'Ask a practice administrator to open the student’s Review hours for the affected date range.',
      'The administrator can remove the incorrect entry from Approved hours in this period. Verify the appointment before approving again if appropriate.',
      'Ask the student to regenerate their PDF after the record is corrected.',
    ],
    title: 'I approved the wrong hours or cannot remove an approval',
  },
  {
    id: 'review-count',
    keywords: 'hours awaiting review badge number students 30 days recent review',
    steps: [
      'The notification counts students with unapproved eligible appointments in the recent review period, rather than the number of individual sessions.',
      'Use the date range in Review hours to check older sessions as needed. Suspended and invite-pending accounts are not included in the active attention count.',
      'Refresh after approving sessions to update the overview and notification.',
    ],
    title: 'The placement notification does not match the report period',
  },
  {
    id: 'review-report',
    keywords:
      'download student placement report pdf admin sign-in required missing hours report period',
    steps: [
      'Sign in with a practice administrator or practitioner administrator account and select Review hours for the student.',
      'Choose the required dates, select Apply dates, then Download PDF. The report uses the saved approved hours for the selected period.',
      'Check that all eligible sessions have been approved. If the download fails, check that you are still signed in and try again.',
    ],
    title: 'Cannot download a student’s placement hours report',
  },
];
