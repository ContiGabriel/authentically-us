import { brand } from '../../theme/tokens';
import ExpandMore from '@mui/icons-material/ExpandMore';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

const HelpLink = ({ children, href }: { children: ReactNode; href: string }) => (
  <Link href={href} rel="noopener noreferrer" target="_blank" variant="body2">
    {children}
  </Link>
);

export const ClinikoBookingGuide = () => (
  <Accordion
    disableGutters
    elevation={0}
    sx={{
      '&::before': { display: 'none' },
      bgcolor: brand.surface,
      border: '1px solid',
      borderColor: brand.border,
      borderRadius: 2,
    }}
  >
    <AccordionSummary
      aria-controls="cliniko-booking-guide"
      expandIcon={<ExpandMore />}
      id="cliniko-booking-guide-heading"
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <InfoOutlined sx={{ color: brand.teal }} />
        <Typography sx={{ fontWeight: 700 }}>How to prepare Cliniko for discovery calls</Typography>
      </Stack>
    </AccordionSummary>
    <AccordionDetails>
      <Stack spacing={2.5}>
        <Typography color="text.secondary">
          When someone books a discovery call on this website, the website creates their patient
          record and appointment in Cliniko. Cliniko provides the available times and sends the
          booking confirmation. Complete the following steps in your Cliniko account so this works
          correctly.
        </Typography>
        <Stack spacing={0.5}>
          <Typography component="h3" sx={{ fontWeight: 700 }}>
            Make the diary available for bookings
          </Typography>
          <Typography color="text.secondary">
            In Cliniko, make sure the selected business, practitioner and discovery call appointment
            type are enabled for online bookings. Assign the appointment type and business to the
            practitioner, and set their working hours. This tells the website where to find free
            appointment times and whose diary to book into.
          </Typography>
          <HelpLink href="https://help.cliniko.com/en/articles/1023963-set-up-online-bookings">
            How to enable online bookings in Cliniko
          </HelpLink>
        </Stack>
        <Stack spacing={0.5}>
          <Typography component="h3" sx={{ fontWeight: 700 }}>
            Reserve time for the call and administration
          </Typography>
          <Typography color="text.secondary">
            In Settings → Appointment types, set the discovery call duration to the combined call
            and administration time. For example, a 15-minute call with 10 minutes of administration
            requires a 25-minute appointment. Clients see the call duration, and the practitioner’s
            diary reserves the full time to prevent overlapping bookings.
          </Typography>
        </Stack>
        <Stack spacing={0.5}>
          <Typography component="h3" sx={{ fontWeight: 700 }}>
            Set up the booking confirmation email
          </Typography>
          <Typography color="text.secondary">
            In Settings → Appointment confirmations, create an email that explains how the call will
            take place, includes the appointment date and time, and contains the
            Appointment.CancellationLink placeholder. Cliniko replaces this placeholder with the
            client’s own cancellation link. Then open the discovery call appointment type in
            Settings → Appointment types and choose that template as its booking confirmation email.
            This gives the client written confirmation and a way to cancel their booking themselves.
          </Typography>
          <HelpLink href="https://help.cliniko.com/en/articles/2890282-a-quick-overview-of-appointment-reminders-confirmations">
            How to assign confirmation emails
          </HelpLink>
          <HelpLink href="https://help.cliniko.com/en/articles/1023945-let-patients-cancel-their-appointments">
            How to add a cancellation link
          </HelpLink>
          <Typography color="text.secondary">
            Discovery calls can be moved to an individual practitioner's calendar after booking.
            Keep the discovery call confirmation and reminder templates generic by using the
            practice name and contact details. Remove practitioner name and contact placeholders
            wherever the client's communications should remain practice-wide.
          </Typography>
          <HelpLink href="https://help.cliniko.com/en/articles/1271323-understanding-placeholders">
            How Cliniko communication placeholders work
          </HelpLink>
        </Stack>
        <Stack spacing={0.5}>
          <Typography component="h3" sx={{ fontWeight: 700 }}>
            Decide when people can book or cancel
          </Typography>
          <Typography color="text.secondary">
            In Settings → Online bookings, set the earliest time someone can book, how far ahead
            they can book and how much notice they must give to cancel online. Set Max appointments
            per day segment to Unlimited to show every available time. A lower limit can hide free
            appointments from the website. These settings apply to online bookings across the
            practice, so choose values that fit your booking and cancellation policies.
          </Typography>
          <HelpLink href="https://help.cliniko.com/en/articles/1150502-specify-the-number-of-available-appointments-shown-online">
            How to control the number of times displayed
          </HelpLink>
        </Stack>
        <Typography color="text.secondary">
          Once these settings are ready, select Test configuration below. The website checks the
          appointment assignment, duration, confirmation template and live availability before
          activating discovery call booking.
        </Typography>
      </Stack>
    </AccordionDetails>
  </Accordion>
);
