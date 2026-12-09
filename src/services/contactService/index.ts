import { request } from '../apiClient';
import type { ContactSubmission } from './interfaces';

const contactService = {
  send: (body: ContactSubmission) =>
    request(body.topic ? '/api/patient/contact' : '/api/contact', {
      body,
      fallback: 'contactForm.weCouldnTSendYourMessage',
    }),
};

export default contactService;
