export const discoveryBooking = {
  adminMinutes: 10,
  business: '2105253652636641473',
  callMinutes: 15,
  practitioner: '2105224659124365852',
  service: '2107908472736590247',
};

export const discoveryEnabled = () => process.env.CLINIKO_CUSTOM_BOOKING === 'true';
