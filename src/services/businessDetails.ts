export const defaultBusinessDetails = {
  accessibilityEmail: 'sarah@authenticallyus.org',
  accessibilityName: 'Sarah Conti, MNCPS (Acc)',
  accessibilityPhone: '07761 368664',
  addressLine1: 'The Coach House, Units 1 & 2 Court Farm,',
  addressLine2: 'Church Lane, Norton, Worcester, WR5 2PS, UK',
  companyNumber: '16957217',
  email: 'admin@authenticallyus.org',
  facebookUrl: '',
  instagramUrl: '',
  name: 'Authentically Us CIC',
  openingHours: '',
  phone: '01905 982958',
  reviewUrl: 'https://g.page/r/CYumRpDfoMkzEBM/review',
};

export type BusinessDetails = typeof defaultBusinessDetails;

export const businessDetailLimits: Record<keyof BusinessDetails, number> = {
  accessibilityEmail: 254,
  accessibilityName: 100,
  accessibilityPhone: 40,
  addressLine1: 120,
  addressLine2: 120,
  companyNumber: 20,
  email: 254,
  facebookUrl: 500,
  instagramUrl: 500,
  name: 100,
  openingHours: 400,
  phone: 40,
  reviewUrl: 500,
};

export const telephoneHref = (phone: string) => {
  const number = phone.replace(/[^+\d]/g, '');
  return (
    'tel:' +
    (number.startsWith('00')
      ? '+' + number.slice(2)
      : number.startsWith('0')
        ? '+44' + number.slice(1)
        : number)
  );
};

export const emailHref = (email: string) =>
  'mailto:' + encodeURIComponent(email).replace('%40', '@');

export const practiceAddress = (details: BusinessDetails) =>
  details.addressLine1 + ' ' + details.addressLine2;

export const practiceDirectionsHref = (details: BusinessDetails) =>
  'https://www.google.com/maps/dir/?api=1&destination=' +
  encodeURIComponent(practiceAddress(details));
