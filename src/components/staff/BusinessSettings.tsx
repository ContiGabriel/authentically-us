import { businessDetailsKey, type BusinessSettingsResponse } from '../../queries/businessQueries';
import { ApiError, request } from '../../services/apiClient';
import { businessDetailLimits, type BusinessDetails } from '../../services/businessDetails';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type SubmitEvent } from 'react';

const url = '/api/admin/business';
const queryKey = ['private', 'business-settings'] as const;

const BusinessDetailsForm = ({
  onSaved,
  saved,
}: {
  onSaved: () => void;
  saved: BusinessSettingsResponse;
}) => {
  const cache = useQueryClient();
  const [draft, setDraft] = useState(saved.details);
  const save = useMutation({
    mutationFn: () =>
      request<BusinessSettingsResponse>(url, {
        body: { details: draft, revision: saved.revision },
      }),
    onSuccess: async result => {
      await cache.cancelQueries({ queryKey: businessDetailsKey });
      cache.setQueryData(queryKey, result);
      cache.setQueryData(businessDetailsKey, result);
      onSaved();
    },
  });
  const changed = Object.keys(draft).some(
    key => draft[key as keyof BusinessDetails] !== saved.details[key as keyof BusinessDetails],
  );
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    save.mutate();
  };
  const field = (
    key: keyof BusinessDetails,
    label: string,
    type = 'text',
    optional = false,
    multiline = false,
  ) => (
    <TextField
      fullWidth
      disabled={save.isPending}
      label={label}
      multiline={multiline}
      minRows={multiline ? 3 : undefined}
      required={!optional}
      type={type}
      value={draft[key]}
      slotProps={{ htmlInput: { maxLength: businessDetailLimits[key] } }}
      onChange={event => {
        setDraft(previous => ({ ...previous, [key]: event.target.value }));
      }}
    />
  );
  const columns = {
    display: 'grid',
    gap: 2,
    gridTemplateColumns: { sm: 'repeat(2, minmax(0, 1fr))', xs: 'minmax(0, 1fr)' },
  };

  return (
    <Stack component="form" onSubmit={submit} spacing={3}>
      <Stack spacing={0.5}>
        <Typography component="h2" variant="h5">
          Business details
        </Typography>
        <Typography color="text.secondary">
          Manage the contact and visitor information displayed on the website and placement reports.
        </Typography>
      </Stack>
      <Stack spacing={2}>
        <Typography variant="h6">Practice information</Typography>
        <Box sx={columns}>
          {field('name', 'Registered business name')}
          {field('companyNumber', 'Company registration number')}
          {field('email', 'Contact email', 'email')}
          {field('phone', 'Contact telephone', 'tel')}
        </Box>
        {field('addressLine1', 'Address line 1')}
        {field('addressLine2', 'Address line 2')}
        <Typography color="text.secondary" variant="body2">
          The contact page map and directions use this address.
        </Typography>
        {field('openingHours', 'Opening hours (optional)', 'text', true, true)}
        <Typography color="text.secondary" variant="body2">
          Enter the opening hours as you want them displayed, one line per day or group of days.
        </Typography>
      </Stack>
      <Divider />
      <Stack spacing={2}>
        <Typography variant="h6">Accessibility contact</Typography>
        <Typography color="text.secondary" variant="body2">
          These details appear in the accessibility statement.
        </Typography>
        {field('accessibilityName', 'Contact name and qualifications')}
        <Box sx={columns}>
          {field('accessibilityEmail', 'Accessibility email', 'email')}
          {field('accessibilityPhone', 'Accessibility telephone', 'tel')}
        </Box>
      </Stack>
      <Divider />
      <Stack spacing={2}>
        <Typography variant="h6">Google reviews</Typography>
        {field('reviewUrl', 'Google review URL (optional)', 'url', true)}
        <Typography color="text.secondary" variant="body2">
          Leave blank to hide the review link in the footer.
        </Typography>
      </Stack>
      {save.error && <Alert severity="error">{save.error.message}</Alert>}
      <Stack direction={{ sm: 'row', xs: 'column' }} spacing={1}>
        <Button type="submit" variant="contained" disabled={!changed || save.isPending}>
          Save business details
        </Button>
        <Button
          disabled={!changed || save.isPending}
          onClick={() => {
            setDraft(saved.details);
            save.reset();
          }}
        >
          Discard changes
        </Button>
        {save.error instanceof ApiError && save.error.status === 409 && (
          <Button onClick={() => void cache.invalidateQueries({ queryKey })}>
            Reload settings
          </Button>
        )}
      </Stack>
    </Stack>
  );
};

export const BusinessSettings = () => {
  const [notice, setNotice] = useState(false);
  const query = useQuery({
    gcTime: 0,
    queryFn: ({ signal }) => request<BusinessSettingsResponse>(url, { signal }),
    queryKey,
    refetchOnWindowFocus: false,
    retry: false,
  });
  if (query.isError) return <Alert severity="error">{query.error.message}</Alert>;
  if (!query.data) return <Typography role="status">Loading business details…</Typography>;
  return (
    <Stack spacing={2}>
      {notice && (
        <Alert severity="success" onClose={() => setNotice(false)}>
          Business details saved.
        </Alert>
      )}
      <BusinessDetailsForm
        key={query.data.revision}
        saved={query.data}
        onSaved={() => setNotice(true)}
      />
    </Stack>
  );
};
