export type BookingConfirmation = {
  email?: FormDataEntryValue;
  firstName?: FormDataEntryValue;
  information?: FormDataEntryValue;
  lastName?: FormDataEntryValue;
  phone?: FormDataEntryValue;
  privacy: boolean;
  replaceAllExisting?: boolean;
  replaceExisting?: boolean;
  requestId: string;
  start: string;
} & BookingSelection;
export type BookingMode = 'initial';
export type BookingOptions = {
  lastDay: string;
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
