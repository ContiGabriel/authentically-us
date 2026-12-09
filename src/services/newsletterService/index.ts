import { request } from '../apiClient';

type NewsletterSignup = { consent: boolean; email: string; name: string; website: string };

const newsletterService = {
  signUp: (body: NewsletterSignup) => request<{ ok: true }>('/api/newsletter', { body }),
};

export default newsletterService;
