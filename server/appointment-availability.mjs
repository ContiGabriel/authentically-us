import { clinikoGet } from './cliniko.mjs';

export const linkId = resource => /\/([1-9]\d{0,19})$/.exec(resource?.links?.self || '')?.[1];
export const londonDay = new Intl.DateTimeFormat('sv-SE', {
  dateStyle: 'short',
  timeZone: 'Europe/London',
});

export const availableTimes = async (appointment, practitioner, day) => {
  const business = linkId(appointment.business);
  const type = linkId(appointment.appointment_type);
  if (!business || !type) throw new Error();
  return bookingTimes(business, practitioner, type, day);
};

export const bookingTimes = async (business, practitioner, type, day) => {
  const query = new URLSearchParams({ from: day, per_page: '100', to: day });
  const result = await clinikoGet(
    `businesses/${business}/practitioners/${practitioner}/appointment_types/${type}/available_times`,
    query,
  );
  if (!result.ok) throw new Error();
  const data = await result.json();
  return data.available_times
    .map(slot => slot.appointment_start)
    .filter(start => Date.parse(start) > Date.now());
};
