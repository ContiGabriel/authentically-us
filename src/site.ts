import { routePaths } from './routes/routePaths.ts';

export const consultationLink = routePaths.discoveryCall;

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
