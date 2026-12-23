import { invitationIssues, signInIssues } from './accountTroubleshooting';
import { HelpTroubleshooting } from './HelpTroubleshooting';

type AccountHelpView = 'sign-in' | 'invitation' | 'password-reset' | 'authenticator-reset';

const recoveryIssueIds = ['too-many-attempts', 'expired-reset', 'sign-in-unavailable'];
const resetIssues = (...ids: string[]) =>
  signInIssues.filter(issue => [...recoveryIssueIds, ...ids].includes(issue.id));

export const AccountAccessHelp = ({ view }: { view: AccountHelpView }) => {
  const content = {
    'authenticator-reset': {
      issues: [...resetIssues('reset-factor-code', 'lost-authenticator'), invitationIssues[1]],
      title: 'Trouble setting up your new authenticator?',
    },
    invitation: {
      issues: [
        ...invitationIssues,
        ...resetIssues('authenticator-code').filter(issue => issue.id !== 'expired-reset'),
      ],
      title: 'Trouble setting up your account?',
    },
    'password-reset': {
      issues: resetIssues(
        'forgot-password',
        'reset-password-mismatch',
        'authenticator-code',
        'lost-authenticator',
      ),
      title: 'Trouble resetting your password?',
    },
    'sign-in': { issues: [...signInIssues, invitationIssues[0]], title: 'Trouble signing in?' },
  }[view];
  return <HelpTroubleshooting compact {...content} />;
};
