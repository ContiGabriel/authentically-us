import { request } from '../apiClient';
import type { ContactSubmission } from './interfaces';

const contactService = {
  send: (body: ContactSubmission) =>
    request('/api/contact', {
      body,
      fallback: 'contactForm.weCouldnTSendYourMessage',
    }),
};

export default contactService;
