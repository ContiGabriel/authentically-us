export type ClientForm = {
  completed: boolean;
  expired: boolean;
  id: string;
  name: string;
  native: boolean;
  url: null | string;
};
export type ClientFormQuestion = {
  id: string;
  label: string;
  required: boolean;
} & (
  | { options: string[]; type: 'checkboxes' | 'radiobuttons' }
  | { type: 'date' | 'paragraph' | 'text' }
);
export type ClientFormDetails = {
  sections: { description: string; id: string; name: string; questions: ClientFormQuestion[] }[];
  version: string;
};
export type ClientFormSubmission = { answers: Record<string, number[] | string>; version: string };
export type ClientInvoice = {
  id: string;
  issuedOn: string;
  number: string;
  paymentUrl: null | string;
  status: string;
  total: string;
};
export type ClientProfile = { email: null | string; firstName: string; name: string };
