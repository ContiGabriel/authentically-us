import patientService from '../services/patientService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ClientForm, ClientFormSubmission } from '../services/patientService/spaceInterfaces';

const spaceKey = ['private', 'patient', 'space'] as const;
const formsKey = [...spaceKey, 'forms'] as const;

export const useClientProfileQuery = () =>
  useQuery({
    queryFn: ({ signal }) => patientService.getProfile(signal),
    queryKey: [...spaceKey, 'profile'],
    retry: false,
  });

export const useClientFormsQuery = () =>
  useQuery({
    queryFn: ({ signal }) => patientService.getForms(signal),
    queryKey: formsKey,
    retry: false,
  });

export const useClientFormQuery = (id: string) =>
  useQuery({
    gcTime: 0,
    queryFn: ({ signal }) => patientService.getForm(id, signal),
    queryKey: [...spaceKey, 'form', id],
    retry: false,
    staleTime: Infinity,
  });

export const useSubmitClientFormMutation = () => {
  const client = useQueryClient();
  return useMutation({
    gcTime: 0,
    mutationFn: ({ id, submission }: { id: string; submission: ClientFormSubmission }) =>
      patientService.submitForm(id, submission),
    onSuccess: async (_, { id }) => {
      await client.cancelQueries({ queryKey: formsKey });
      client.setQueryData<{ forms: ClientForm[] }>(
        formsKey,
        current =>
          current && {
            forms: current.forms.map(form =>
              form.id === id ? { ...form, completed: true, native: false, url: null } : form,
            ),
          },
      );
      void client.invalidateQueries({ queryKey: formsKey });
    },
  });
};

export const useClientInvoicesQuery = () =>
  useQuery({
    queryFn: ({ signal }) => patientService.getInvoices(signal),
    queryKey: [...spaceKey, 'invoices'],
    retry: false,
  });

