import { practitioners, reviewers, type HelpTopic } from './helpTypes.ts';
import {
  appointmentIssues,
  discoveryIssues,
  inboxIssues,
  placementIssues,
  reviewIssues,
  supervisionIssues,
  workIssues,
} from './practiceTroubleshooting.ts';

export const practiceHelp: HelpTopic[] = [
  {
    category: 'practice',
    id: 'appointments',
    issues: appointmentIssues,
    keywords: 'calendar diary session business room schedule bookings',
    note: 'If Appointments is unavailable, ask an administrator to check the Cliniko connection and your linked practitioner record.',
    roles: ['student', ...practitioners],
    steps: [
      'Open Appointments from the portal menu. The next appointment appears at the top, followed by future appointments grouped by date.',
      'Check the time and business or room against each appointment. Use Next page if more appointments are available.',
      'Manage appointment changes and attendance in Cliniko. The portal reads your linked Cliniko diary.',
    ],
    summary: 'Check your diary, client appointment times and room locations.',
    title: 'View upcoming appointments',
  },
  {
    category: 'practice',
    id: 'placement',
    issues: placementIssues,
    keywords:
      'student target progress university placement certificate PDF report approved pending date range',
    note: 'Only approved sessions appear in the placement report. Future appointments and unapproved sessions are excluded.',
    roles: ['student'],
    steps: [
      'Open Placement hours. Review your approved placement total and progress towards your target, if one was set.',
      'Choose the From and To dates, then select Apply dates to view the breakdown for that period.',
      'Select Download PDF to create a report of approved hours for the selected period.',
      'Ask a practitioner to review any attended appointments that are missing from your approved hours. A 50-minute session is credited as one hour after approval, including administration.',
    ],
    summary: 'Check approved hours, progress towards your target and export a formal PDF.',
    title: 'Track placement hours and download a report',
  },
  {
    category: 'practice',
    id: 'work',
    issues: workIssues,
    keywords:
      'worked hours total attendance calculation time 50 minutes 10 minutes admin breakdown manual entry report pdf download',
    roles: practitioners,
    steps: [
      'Open Work hours. This month shows confirmed totals and appointments grouped by week. History groups earlier records by year, month and week.',
      'Open Needs review to find every completed appointment awaiting your decision, including older appointments. Select Review on an entry.',
      'Check and adjust the actual client contact and administration minutes. Select Confirm worked, or Not worked if you did not work the entry.',
      'Only confirmed time contributes to your totals. You can use View / edit to correct a previous decision; the review history records every change.',
      'Saved work hours remain available if the appointment is changed or deleted in Cliniko. Use Refresh this month to check for newly completed appointments.',
      'Select Add manual entry for work that does not appear in your saved log. Choose the work date and activity, enter your actual minutes and select Add confirmed entry. You can later correct the date, activity or duration.',
      'Select Download report, choose a date range or a preset such as This year or All time, then Download PDF. The report includes confirmed imported and manual entries for that period, with totals and practice details.',
    ],
    summary: 'Understand your client contact time, administration time and discovery call totals.',
    title: 'Review your work hours',
  },
  {
    category: 'practice',
    id: 'supervision',
    issues: supervisionIssues,
    keywords:
      'supervisor recurring repeat schedule meeting confirm reschedule audit CSV overdue past attendance',
    note: 'A notification count identifies past sessions that still need confirmation.',
    roles: practitioners,
    steps: [
      'Open Supervision and select Schedule supervision.',
      'Enter your supervisor’s full name, optional telephone and contact details, the first appointment date and time, and the session duration.',
      'For a recurring schedule, choose Repeat and the end date. Check the past-attendance option only if you attended every past session in that schedule.',
      'Use Upcoming for future sessions and Reschedule if an individual date changes. Date changes are recorded.',
      'Open Needs confirmation after a session has taken place and confirm that you attended. Confirmed records are locked and listed by year under Confirmed.',
      'Select Download audit CSV to download your supervision records for auditing.',
    ],
    summary:
      'Create one-off or recurring supervision sessions, confirm attendance and export audit records.',
    title: 'Schedule and record supervision',
  },
  {
    category: 'management',
    id: 'discovery',
    issues: discoveryIssues,
    keywords:
      'assign to me unassign reassign claim discovery consultation history patient call details calendar',
    roles: practitioners,
    steps: [
      'Open Discovery calls and select Upcoming to review future calls. The notification count shows calls awaiting assignment.',
      'Choose Assign to me on an unassigned call, or use its three-dot menu and select Assign practitioner to choose a colleague.',
      'Use Call details on a call assigned to you to see the information needed for the call.',
      'If a future call needs to move, use the assignment menu to reassign it or Unassign to return it to the shared discovery diary. Assignment changes update the practitioner in Cliniko.',
      'After the call, mark attendance in Cliniko. Open Work hours and confirm the actual contact and administration minutes in Needs review. Past calls appear under History, where assignment changes are locked.',
    ],
    summary: 'Find unassigned calls, allocate a practitioner and record attendance in Cliniko.',
    title: 'Manage and assign discovery calls',
  },
  {
    category: 'management',
    id: 'inbox',
    issues: inboxIssues,
    keywords: 'message email reply enquiry contact resolved handled unread notification',
    note: 'The inbox shows unresolved messages in its notification count. Treat all contact information as confidential.',
    roles: reviewers,
    steps: [
      'Open Contact inbox to see enquiries sent through the public contact form.',
      'Read the message and use the sender’s email link to reply through your email application.',
      'Once the enquiry has been dealt with, select Mark as handled. This updates the shared record for your colleagues.',
    ],
    summary: 'Review new enquiries and keep the shared inbox up to date.',
    title: 'Respond to contact messages',
  },
  {
    category: 'management',
    id: 'review',
    issues: reviewIssues,
    keywords:
      'approve review student placement hours attended target notification 50 minutes remove approval download pdf report',
    note: 'A practice administrator can remove an incorrect approval. This section is shown when Cliniko is connected and students exist.',
    roles: reviewers,
    steps: [
      'Open Approve placement hours. The student overview shows progress and indicates which students have hours to review.',
      'Select Review hours beside a student and choose the relevant date range. Select Apply dates.',
      'Check each appointment against attendance and client contact in Cliniko, then select Approve as attended for the sessions you have verified.',
      'Review Approved hours in this period. A 50-minute client session earns one hour including the 10 minutes of administration.',
      'If you are an administrator, select Download PDF to generate the selected student’s approved-hours report for the applied date range.',
    ],
    summary: 'Review individual student progress and credit attended client sessions.',
    title: 'Approve student placement hours',
  },
];
