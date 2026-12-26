import { businessDetailsKey, type BusinessSettingsResponse } from '../../queries/businessQueries';
import { ApiError, request } from '../../services/apiClient';
import { businessDetailLimits, type BusinessDetails } from '../../services/businessDetails';
import { SettingsSection } from './SettingsSection';
import { SettingsVerificationDialog } from './SettingsVerificationDialog';
import AccessibilityNewOutlined from '@mui/icons-material/AccessibilityNewOutlined';
import BusinessOutlined from '@mui/icons-material/BusinessOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import SaveOutlined from '@mui/icons-material/SaveOutlined';
import StarBorderOutlined from '@mui/icons-material/StarBorderOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type SubmitEvent } from 'react';
import type { AdminCredentials } from './AdminVerificationFields';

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
  const [contactNotifications, setContactNotifications] = useState(
    saved.contactNotifications ?? false,
  );
  const [confirm, setConfirm] = useState(false);
  const save = useMutation({
    gcTime: 0,
    mutationFn: (credentials: AdminCredentials) =>
      request<BusinessSettingsResponse>(url, {
        body: { ...credentials, contactNotifications, details: draft, revision: saved.revision },
      }),
    onSuccess: async result => {
      setConfirm(false);
      await cache.cancelQueries({ queryKey: businessDetailsKey });
      cache.setQueryData(queryKey, result);
      cache.setQueryData(businessDetailsKey, {
        details: result.details,
        revision: result.revision,
      });
      onSaved();
    },
  });
  const changed =
    contactNotifications !== (saved.contactNotifications ?? false) ||
    Object.keys(draft).some(
      key => draft[key as keyof BusinessDetails] !== saved.details[key as keyof BusinessDetails],
    );
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    save.reset();
    setConfirm(true);
  };
  const field = (
    key: keyof BusinessDetails,
    label: string,
    type = 'text',
    optional = false,
    multiline = false,
    helperText?: string,
  ) => (
    <TextField
      fullWidth
      disabled={save.isPending}
      label={label}
      helperText={helperText}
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
    <Stack component="form" onSubmit={submit} spacing={2.5}>
      <Typography color="text.secondary">
        Manage the contact and visitor information displayed on the website and placement reports.
      </Typography>
      <SettingsSection
        icon={BusinessOutlined}
        title="Practice information"
        description="Registered business and public contact details."
      >
        <Box sx={columns}>
          {field('name', 'Registered business name')}
          {field('companyNumber', 'Company registration number')}
          {field('email', 'Contact email', 'email')}
          {field('phone', 'Contact telephone', 'tel')}
        </Box>
      </SettingsSection>
      <SettingsSection
        icon={MailOutlined}
        title="Enquiry notifications"
        description="Get an email when someone sends a message through the contact form. The message itself stays in Contact inbox."
      >
        <FormControlLabel
          control={
            <Switch
              checked={contactNotifications}
              disabled={save.isPending}
              onChange={(_, checked) => setContactNotifications(checked)}
            />
          }
          label="Email the contact address for new enquiries"
        />
        <Typography color="text.secondary" variant="body2">
          Sent from admin@authenticallyus.org to {draft.email || 'the contact email above'}. Set up
          the Google Workspace SMTP relay before enabling notifications.
        </Typography>
      </SettingsSection>
      <SettingsSection
        icon={LocationOnOutlined}
        title="Location and opening hours"
        description="The contact page map and directions use this address."
      >
        {field('addressLine1', 'Address line 1')}
        {field('addressLine2', 'Address line 2')}
        {field(
          'openingHours',
          'Opening hours (optional)',
          'text',
          true,
          true,
          'Enter one line per day or group of days.',
        )}
      </SettingsSection>
      <SettingsSection
        icon={AccessibilityNewOutlined}
        title="Accessibility contact"
        description="These details appear in the accessibility statement."
      >
        {field('accessibilityName', 'Contact name and qualifications')}
        <Box sx={columns}>
          {field('accessibilityEmail', 'Accessibility email', 'email')}
          {field('accessibilityPhone', 'Accessibility telephone', 'tel')}
        </Box>
      </SettingsSection>
      <SettingsSection
        icon={StarBorderOutlined}
        title="Social media and reviews"
        description="Enter full HTTPS links for the website footer. Leave a field blank to hide its link."
      >
        <Box sx={columns}>
          {field('facebookUrl', 'Facebook page URL (optional)', 'url', true)}
          {field('instagramUrl', 'Instagram profile URL (optional)', 'url', true)}
        </Box>
        {field('reviewUrl', 'Google review URL (optional)', 'url', true)}
      </SettingsSection>
      {save.error && <Alert severity="error">{save.error.message}</Alert>}
      <Stack
        direction={{ sm: 'row', xs: 'column' }}
        spacing={1}
        sx={{ alignItems: { sm: 'center', xs: 'stretch' }, justifyContent: 'flex-end' }}
      >
        {changed && (
          <Typography color="text.secondary" variant="body2" sx={{ mr: 'auto' }}>
            Unsaved changes
          </Typography>
        )}
        <Button
          disabled={!changed || save.isPending}
          onClick={() => {
            setDraft(saved.details);
            setContactNotifications(saved.contactNotifications ?? false);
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
        <Button
          type="submit"
          variant="contained"
          disabled={!changed || save.isPending}
          startIcon={<SaveOutlined />}
        >
          {save.isPending ? 'Saving…' : 'Save business details'}
        </Button>
      </Stack>
      {confirm && (
        <SettingsVerificationDialog
          busy={save.isPending}
          description="Verify your identity to save your business details and notification settings."
          error={save.error}
          onClose={() => setConfirm(false)}
          onConfirm={credentials => save.mutate(credentials)}
          title="Confirm business details"
        />
      )}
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
