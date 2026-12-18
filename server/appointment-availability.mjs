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

export const bookingTimes = async (business, practitioner, type, from, to = from) => {
  const slots = new Set();
  const path = `businesses/${business}/practitioners/${practitioner}/appointment_types/${type}/available_times`;
  for (let page = 1; page <= 50; page++) {
    const query = new URLSearchParams({ from, page: String(page), per_page: '100', to });
    const result = await clinikoGet(path, query);
    if (!result.ok) {
      await result.body?.cancel();
      throw new Error('Could not read booking availability.');
    }
    const data = await result.json();
    for (const slot of data.available_times) {
      const time = Date.parse(slot.appointment_start);
      if (!(time > Date.now())) continue;
      const day = londonDay.format(new Date(time));
      if (day >= from && day <= to) slots.add(new Date(time).toISOString());
    }
    if (!data.links?.next) return [...slots].sort();
  }
  throw new Error('Booking availability exceeded its paging limit.');
};
