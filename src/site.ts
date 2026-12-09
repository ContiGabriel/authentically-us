import { routePaths } from './routes/routePaths';

export const practiceContact = {
  email: 'admin@authenticallyus.org',
  emailHref: 'mailto:admin@authenticallyus.org',
  phone: '01905 982958',
  phoneHref: 'tel:+441905982958',
} as const;

export const consultationLink = `${routePaths.clientPortal}?view=booking`;
export const review = 'https://g.page/r/CYumRpDfoMkzEBM/review';

export const sessionOptions = [
  {
    duration: 'services.upToSixSessions',
    fee: '£30',
    name: 'services.reducedCostSessions',
    text: 'services.availableToClientsOnALow',
  },
  {
    duration: 'services.ongoingSessions',
    fee: '£60',
    name: 'services.privateSessions',
    text: 'services.ongoingCounsellingForNeurodivergentAdultsOf',
  },
  {
    duration: 'services.ongoingSessions',
    fee: '£70',
    name: 'services.payItForwardSessions',
    text: 'services.10FromEachSessionFundsReduced',
  },
];
