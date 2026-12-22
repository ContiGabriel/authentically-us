import { reviewers, type HelpTopic } from './helpTypes.ts';

export const clientBookingHelp: HelpTopic = {
  category: 'management',
  id: 'client-booking',
  issues: [
    {
      id: 'time-taken',
      keywords:
        'time slot taken choose a valid discovery call date booking period choose available time cannot book',
      steps: [
        'Available times can change while a client completes the form. Ask them to choose another available date or time and confirm their details.',
        'If the website reports that a previous booking is awaiting confirmation, ask the administrator to investigate before the client makes another booking.',
      ],
      title: 'That time is no longer available. Please choose another time.',
    },
    {
      id: 'invalid-details',
      keywords:
        'invalid booking details check details enter your name email phone privacy policy mandatory fields additional information',
      steps: [
        'Ask the client to check the highlighted required fields, including name, email address and telephone number, and accept the privacy policy.',
        'Use their own contact email. The booking process checks for existing discovery calls associated with that email.',
        'If valid details are still rejected, ask them to contact the practice. Do not ask for sensitive health information through ordinary email.',
      ],
      title: 'The booking details could not be accepted',
    },
    {
      id: 'existing-booking',
      keywords:
        'would you like to replace it override duplicate existing discovery booking more than one upcoming replace all existing appointments',
      steps: [
        'If the client wishes to rearrange their own existing call, they can choose the new slot and accept the website’s replace prompt.',
        'When multiple upcoming calls are associated with their email, the website may ask to replace all existing bookings. They should only confirm if those are their own calls and they intend to replace them.',
        'If a replacement is uncertain or the old call still appears, ask the administrator to check Cliniko before creating another booking.',
      ],
      title: 'An upcoming discovery call is already booked with these details',
    },
    {
      id: 'changed-booking',
      keywords:
        'existing discovery booking changed review your details confirm a new booking booking settings changed please reload',
      steps: [
        'Refresh the booking page or check the current appointment with the practice. Its details may have changed since the client started the form.',
        'Ask the client to review the updated details before confirming a new booking. If the outcome of the earlier request is uncertain, contact the practice administrator rather than creating another appointment.',
      ],
      title: 'Your existing discovery call has changed',
    },
    {
      id: 'booking-needs-checking',
      keywords:
        'booking reference awaiting confirmation check booking again duplicate timeout appointment pending',
      steps: [
        'Ask the client to keep the booking reference and use Check booking again on their current screen if offered.',
        'If it remains uncertain, ask them to contact the practice with the reference. The administrator should check the existing patient and appointment in Cliniko.',
        'Avoid making a second booking until the original request has been resolved.',
      ],
      title: 'Let’s check your booking or we could not confirm your booking',
    },
    {
      id: 'missing-email',
      keywords: 'missing confirmation spam junk mail incorrect email cancellation confirmation',
      steps: [
        'Ask the client to check their spam or junk folder and confirm the email address used to book.',
        'Use the booking reference to check that the appointment exists and was confirmed. Verify the email address and confirmation history in Cliniko.',
        'Ask an administrator to check the assigned confirmation template if the problem is recurring. Confirm the arrangement through an approved practice channel.',
      ],
      title: 'The client has not received their confirmation email',
    },
    {
      id: 'cancel-call',
      keywords:
        'cancel appointment cancellation notice expired cancellation link reschedule no email',
      steps: [
        'Ask the client to use the cancellation instructions in their confirmation email. Online cancellation may be restricted by the practice’s notice period.',
        'If the email or link is unavailable, ask the client to contact the practice directly. Identify the correct appointment in Cliniko using the practice’s normal identity checks.',
        'Arrange the cancellation or change in Cliniko through the authorised practice process and confirm it with the client.',
      ],
      title: 'The client wants to cancel but their cancellation link does not work',
    },
    {
      id: 'public-booking-unavailable',
      keywords:
        'online booking unavailable no available dates times no slots too many booking requests',
      steps: [
        'Ask the client to try another available date. If their page reports too many requests, wait a few minutes before retrying.',
        'If the booking page remains unavailable or the booking button is missing, ask the administrator to check the connection, discovery call settings and live availability.',
        'Offer the practice contact details so the client can discuss the available options.',
      ],
      title: 'Discovery call booking is currently unavailable or no dates are shown',
    },
  ],
  keywords:
    'client patient public booking discovery call cancel reschedule duplicate confirmation contact privacy policy details',
  roles: reviewers,
  steps: [
    'Ask the client to use Book a Discovery Call on the practice website. They choose an available date and time, enter their contact details and acknowledge the privacy policy.',
    'They can add optional information for the appointment. The website stores it with the appointment notes in Cliniko.',
    'The booking confirmation screen shows the date, time, details and booking reference. The confirmation email and any cancellation instructions are provided through Cliniko.',
    'If a booking is uncertain or incomplete, check the original booking with the practice administrator before arranging another appointment.',
  ],
  summary:
    'Assist clients with public booking errors, existing appointments and confirmation emails.',
  title: 'Help a client book, rearrange or cancel a discovery call',
};
