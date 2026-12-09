export type BookingConfirmation = {
  email?: FormDataEntryValue;
  firstName?: FormDataEntryValue;
  lastName?: FormDataEntryValue;
  privacy: boolean;
  requestId: string;
  start: string;
} & BookingSelection;
export type BookingMode = 'followup' | 'initial';
export type BookingOptions = {
  locations: Choice[];
  practitioners: Choice[];
  services: ({ duration: number } & Choice)[];
  today: string;
};
export type BookingSelection = {
  day: string;
  location: string;
  mode: BookingMode;
  practitioner: string;
  service: string;
};
type Choice = { id: string; name: string };
