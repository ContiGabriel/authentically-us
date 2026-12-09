import newsletterService from '../services/newsletterService';
import { useMutation } from '@tanstack/react-query';

export const useNewsletterSignupMutation = () =>
  useMutation({ gcTime: 0, mutationFn: newsletterService.signUp });
