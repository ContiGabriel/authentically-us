import contactService from '../services/contactService';
import { useMutation } from '@tanstack/react-query';

export const useSendContactMutation = () =>
  useMutation({ gcTime: 0, mutationFn: contactService.send });
