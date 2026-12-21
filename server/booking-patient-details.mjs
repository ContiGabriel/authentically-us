const messages = {
  accepted_privacy_policy: 'Please confirm that you have read the privacy policy.',
  email: 'Check your email address. Enter a valid address such as name@example.com.',
  first_name: 'Check your first name. Enter between 1 and 50 characters.',
  last_name: 'Check your last name. Enter between 1 and 255 characters.',
  patient_phone_numbers:
    'Check your telephone number. Enter 7–15 digits, including the country code if needed.',
};

const text = value => (typeof value === 'string' ? value.trim() : '');

export const patientDetails = ({ email, firstName, lastName, phone, privacy }) => {
  const first = text(firstName);
  const last = text(lastName);
  const address = text(email);
  const number = text(phone);
  const digits = number.replace(/\D/g, '');
  const errors = [];
  if (!first || first.length > 50) errors.push(messages.first_name);
  if (!last || last.length > 255) errors.push(messages.last_name);
  if (address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))
    errors.push(messages.email);
  if (!/^[+\d\s().-]{7,40}$/.test(number) || digits.length < 7 || digits.length > 15)
    errors.push(messages.patient_phone_numbers);
  if (privacy !== true) errors.push(messages.accepted_privacy_policy);
  return {
    details: {
      accepted_email_marketing: false,
      accepted_privacy_policy: true,
      email: address,
      first_name: first,
      last_name: last,
      patient_phone_numbers: [{ number, phone_type: 'Other' }],
      receives_confirmation_emails: true,
      unsubscribe_sms_marketing: true,
    },
    errors,
  };
};

export const patientRejection = error => {
  if (error.status === 429)
    return [429, { error: 'The booking service is busy. Please wait a moment and try again.' }];
  if ([401, 403, 404].includes(error.status))
    return [
      503,
      {
        code: 'booking_patient_unavailable',
        error:
          'The booking service is currently unavailable. Please contact the practice to arrange your discovery call.',
      },
    ];

  const fields = Object.keys(error.validationErrors ?? {});
  const problems = Object.entries(messages)
    .filter(([field]) =>
      fields.some(
        key => key === field || key.startsWith(field + '.') || key.startsWith(field + '['),
      ),
    )
    .map(([, message]) => message);
  return [
    422,
    {
      error: problems.length
        ? problems.join(' ')
        : 'The booking service could not save your details. Please contact the practice to arrange your discovery call.',
    },
  ];
};
