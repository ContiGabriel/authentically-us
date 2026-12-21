import { practitionerPortal } from '../../services/practitionerPortal';
import { brand } from '../../theme/tokens';
import { PortalRecordList, PortalRecordStack } from '../layout/PortalRecordList';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const scheduleDate = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'full',
  timeZone: 'Europe/London',
});
const scheduleTime = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/London',
});

type Appointment = Awaited<ReturnType<typeof practitionerPortal.appointments>>['rows'][number];

const AppointmentTime = ({ ends, starts }: Appointment) => (
  <Stack
    direction="row"
    spacing={0.75}
    sx={{ alignItems: 'center', fontVariantNumeric: 'tabular-nums' }}
  >
    <ScheduleOutlined fontSize="small" />
    <time dateTime={starts}>{scheduleTime.format(new Date(starts))}</time>
    {Number.isFinite(Date.parse(ends)) && (
      <>
        <span>to</span>
        <time dateTime={ends}>{scheduleTime.format(new Date(ends))}</time>
      </>
    )}
  </Stack>
);

const AppointmentLocation = ({ business }: Pick<Appointment, 'business'>) => (
  <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', minWidth: 0 }}>
    <LocationOnOutlined fontSize="small" sx={{ flexShrink: 0 }} />
    <Typography
      component="span"
      sx={{ color: brand.muted, overflowWrap: 'anywhere' }}
      variant="body2"
    >
      {business || 'Location unavailable'}
    </Typography>
  </Stack>
);

export const AppointmentSchedule = ({
  firstPage,
  rows,
}: {
  firstPage: boolean;
  rows: Appointment[];
}) => {
  if (!rows.length)
    return (
      <Stack
        spacing={1}
        sx={{
          alignItems: 'center',
          bgcolor: brand.tint,
          borderRadius: 3,
          px: 2,
          py: 5,
          textAlign: 'center',
        }}
      >
        <CalendarMonthOutlined sx={{ color: brand.teal, fontSize: 36 }} />
        <Typography component="h2" variant="h6">
          {firstPage ? 'No upcoming appointments' : 'No appointments on this page'}
        </Typography>
      </Stack>
    );

  const [next, ...later] = rows;
  const nextMinutes = Math.round((Date.parse(next.ends) - Date.parse(next.starts)) / 60_000);
  const days = new Map<string, Appointment[]>();
  for (const row of firstPage ? later : rows) {
    const day = scheduleDate.format(new Date(row.starts));
    const dayRows = days.get(day);
    if (dayRows) dayRows.push(row);
    else days.set(day, [row]);
  }
  return (
    <PortalRecordStack spacing={2.5}>
      {firstPage && (
        <Stack
          direction={{ md: 'row', xs: 'column' }}
          spacing={2}
          sx={{
            alignItems: { md: 'center', xs: 'stretch' },
            background: `linear-gradient(120deg, ${brand.nextAppointmentGradientStart} 0%, ${brand.nextAppointmentGradientMiddle} 60%, ${brand.reportSurface} 100%)`,
            border: `1px solid ${brand.border}`,
            borderRadius: 3,
            color: brand.teal,
            justifyContent: 'space-between',
            p: { sm: 3.5, xs: 2.25 },
          }}
        >
          <Stack direction="row" spacing={1.75} sx={{ alignItems: 'center', minWidth: 0 }}>
            <Box
              sx={{
                bgcolor: brand.nextAppointmentIcon,
                borderRadius: '1rem',
                display: 'grid',
                flexShrink: 0,
                height: { sm: 64, xs: 50 },
                placeItems: 'center',
                width: { sm: 64, xs: 50 },
              }}
            >
              <CalendarMonthOutlined sx={{ fontSize: { sm: 34, xs: 28 } }} />
            </Box>
            <Stack spacing={0.5} sx={{ minWidth: 0 }}>
              <Typography
                component="h2"
                sx={{ color: brand.muted, fontSize: '.9rem', fontWeight: 700 }}
              >
                {next.discovery ? 'Next discovery call' : 'Next appointment'}
              </Typography>
              <Typography
                component="strong"
                sx={{ fontSize: { sm: '1.6rem', xs: '1.25rem' }, overflowWrap: 'anywhere' }}
              >
                {next.patient || 'Appointment'}
              </Typography>
            </Stack>
          </Stack>
          <Stack
            spacing={0.75}
            sx={{
              borderInlineStart: { md: `1px solid ${brand.border}` },
              borderTop: { md: 0, xs: `1px solid ${brand.border}` },
              flexShrink: 0,
              pl: { md: 3 },
              pt: { md: 0, xs: 1.5 },
            }}
          >
            <Typography component="div" sx={{ fontWeight: 650 }}>
              {scheduleDate.format(new Date(next.starts))}
            </Typography>
            <AppointmentTime {...next} />
            <AppointmentLocation business={next.business} />
            {nextMinutes > 0 && (
              <Typography component="div" sx={{ color: brand.muted }} variant="body2">
                {nextMinutes} minutes
              </Typography>
            )}
          </Stack>
        </Stack>
      )}
      <PortalRecordList aria-label="Upcoming appointment records" resetKey={rows[0]?.id}>
        <Stack spacing={3}>
          {[...days].map(([day, dayRows]) => (
            <Stack key={day} spacing={1.25}>
              <Typography component="h2" sx={{ fontWeight: 750 }} variant="h6">
                {day}
              </Typography>
              <Stack component="ul" spacing={1} sx={{ listStyle: 'none', m: 0, p: 0 }}>
                {dayRows.map(row => (
                  <Box
                    component="li"
                    key={row.id}
                    sx={{
                      alignItems: { sm: 'center' },
                      border: `1px solid ${brand.border}`,
                      borderRadius: 2,
                      display: 'grid',
                      gap: { sm: 2, xs: 0.75 },
                      gridTemplateColumns: { sm: 'minmax(0, 1fr) minmax(0, 15rem)', xs: '1fr' },
                      px: 2,
                      py: 1.5,
                    }}
                  >
                    <Stack spacing={0.25}>
                      <Typography
                        component="strong"
                        sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}
                      >
                        {row.patient || 'Appointment'}
                      </Typography>
                      {row.discovery && (
                        <Typography color="primary" variant="body2">
                          Discovery call
                        </Typography>
                      )}
                    </Stack>
                    <Stack spacing={0.5} sx={{ overflowWrap: 'anywhere' }}>
                      <AppointmentTime {...row} />
                      <AppointmentLocation business={row.business} />
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </Stack>
          ))}
        </Stack>
      </PortalRecordList>
    </PortalRecordStack>
  );
};
