import { request } from '../../services/apiClient';
import { ClinikoApiKey } from './ClinikoApiKey';
import { ClinikoBookingGuide } from './ClinikoBookingGuide';
import { ClinikoSettingsConfirmation, type SettingsAction } from './ClinikoSettingsConfirmation';
import { SettingsSection } from './SettingsSection';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import PhoneInTalkOutlined from '@mui/icons-material/PhoneInTalkOutlined';
import SaveOutlined from '@mui/icons-material/SaveOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

type Settings = {
  adminMinutes: number;
  bookingUrl: string;
  business: string;
  callMinutes: number;
  enabled: boolean;
  hasApiKey: boolean;
  practitioner: string;
  revision: string;
  selectionNames?: Partial<Record<'business' | 'practitioner' | 'service', string>>;
  service: string;
  setupComplete: boolean;
};
type Option = { duration?: number; id: string; name: string };
type Options = { businesses: Option[]; practitioners: Option[]; services: Option[] };
type Check = {
  checks: { detail: string; label: string; status: 'pass' | 'warning' | 'fail' }[];
  connected: boolean;
  options: Options;
  ready: boolean;
};
const url = '/api/admin/cliniko';
const queryKey = ['private', 'cliniko-settings'];
const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Please try again.';

const SettingsForm = ({ settings }: { settings: Settings }) => {
  const cache = useQueryClient();
  const [draft, setDraft] = useState(() => ({
    ...settings,
    bookingUrl: settings.bookingUrl ? new URL(settings.bookingUrl).origin : '',
  }));
  const [apiKey, setApiKey] = useState('');
  const [check, setCheck] = useState<Check>();
  const [tested, setTested] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState<SettingsAction | null>(null);
  const discoveryActive = settings.setupComplete && settings.enabled;
  const askToConfirm = (action: SettingsAction) => {
    setError('');
    setConfirm(action);
  };
  const savedOptions = useQuery({
    enabled: settings.hasApiKey && !apiKey,
    queryFn: ({ signal }) => request<{ options: Options }>(url + '?view=options', { signal }),
    queryKey: [...queryKey, 'options', settings.revision],
    retry: false,
    staleTime: 5 * 60_000,
  });
  const options = check?.connected
    ? check.options
    : apiKey
      ? undefined
      : savedOptions.data?.options;
  const connectionValid = apiKey
    ? Boolean(check?.connected)
    : savedOptions.isSuccess && !savedOptions.isError;
  const change = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setDraft(previous => ({ ...previous, [key]: value }));
    setTested(false);
  };
  const test = async () => {
    setBusy(true);
    setError('');
    setTested(false);
    setCheck(undefined);
    try {
      const result = await request<Check>(url, { body: { ...draft, action: 'test', apiKey } });
      setCheck(result);
      setTested(result.ready);
    } catch (issue) {
      setError(errorMessage(issue));
    } finally {
      setBusy(false);
    }
  };
  const save = async (password: string, factor: string) => {
    if (!confirm) return;
    setBusy(true);
    setError('');
    try {
      const result = await request<{ settings: Settings }>(url, {
        body:
          confirm === 'save'
            ? { ...draft, action: confirm, apiKey, factor, password }
            : { action: confirm, factor, password, revision: settings.revision },
      });
      setApiKey('');
      setConfirm(null);
      cache.setQueryData(queryKey, result);
      if (confirm === 'remove-key' || confirm === 'clear-settings') {
        cache.removeQueries({ queryKey: [...queryKey, 'options'] });
      }
      cache.setQueryData(['booking', 'config'], {
        bookingEnabled: result.settings.setupComplete && result.settings.enabled,
        configured: result.settings.setupComplete,
      });
      await Promise.all([
        cache.invalidateQueries({ queryKey: ['booking'] }),
        cache.invalidateQueries({ queryKey: ['private', 'staff', 'dashboard'] }),
      ]);
    } catch (issue) {
      setError(errorMessage(issue));
    } finally {
      setBusy(false);
    }
  };
  const select = (
    key: 'business' | 'practitioner' | 'service',
    label: string,
    options: Option[],
  ) => (
    <TextField
      select
      fullWidth
      label={label}
      value={draft[key]}
      disabled={busy}
      onChange={event => change(key, event.target.value)}
    >
      <MenuItem value="">Choose an option</MenuItem>
      {draft[key] && !options.some(option => option.id === draft[key]) && (
        <MenuItem value={draft[key]}>
          {draft[key] === settings[key] && settings.selectionNames?.[key]
            ? settings.selectionNames[key]
            : savedOptions.isFetching
              ? 'Loading saved selection…'
              : 'Saved selection (name unavailable)'}
        </MenuItem>
      )}
      {options.map(option => (
        <MenuItem key={option.id} value={option.id}>
          {option.name}
          {option.duration ? ' · ' + option.duration + ' min' : ''}
        </MenuItem>
      ))}
    </TextField>
  );
  return (
    <Stack spacing={2.5}>
      <Alert severity={settings.setupComplete ? 'success' : 'info'}>
        {settings.setupComplete
          ? 'Cliniko configuration saved.'
          : 'Set up Cliniko to enable connected features across the website and practitioner portal.'}
      </Alert>
      <SettingsSection
        icon={LinkOutlined}
        title="1. Connect your practice"
        description="Manage the secure connection to your Cliniko account."
      >
        <ClinikoApiKey
          busy={busy}
          hasApiKey={settings.hasApiKey}
          replacementPending={Boolean(apiKey)}
          saved={settings.setupComplete}
          onRemove={() => askToConfirm('remove-key')}
          onChange={key => {
            setApiKey(key);
            setCheck(undefined);
            setTested(false);
          }}
        />
        <TextField
          label="Cliniko practice address (optional)"
          helperText="Used for the Open Cliniko link in the staff portal."
          placeholder="https://yourpractice.uk3.cliniko.com"
          value={draft.bookingUrl}
          fullWidth
          disabled={busy}
          onChange={event => change('bookingUrl', event.target.value)}
          onBlur={event => {
            const address = event.target.value.replace(/\/bookings\/?$/, '');
            if (address !== draft.bookingUrl) change('bookingUrl', address);
          }}
        />
        <Button
          variant="outlined"
          onClick={() => void test()}
          disabled={busy || (!apiKey && !settings.hasApiKey)}
          sx={{
            alignSelf: { sm: 'flex-start', xs: 'stretch' },
            width: { sm: 'auto', xs: '100%' },
          }}
        >
          Test connection
        </Button>
      </SettingsSection>
      <SettingsSection
        icon={PhoneInTalkOutlined}
        title="2. Discovery calls"
        description="Decide how online discovery calls are booked and how much time to reserve in Cliniko."
      >
        {discoveryActive ? (
          <Stack
            direction={{ sm: 'row', xs: 'column' }}
            spacing={1.5}
            sx={{ alignItems: { sm: 'center', xs: 'flex-start' }, justifyContent: 'space-between' }}
          >
            <Chip color="success" label="Discovery call booking enabled" variant="outlined" />
            <Button
              color="error"
              variant="outlined"
              disabled={busy}
              onClick={() => askToConfirm('disable-discovery')}
              sx={{ width: { sm: 'auto', xs: '100%' } }}
            >
              Disable discovery calls
            </Button>
          </Stack>
        ) : (
          <FormControlLabel
            control={
              <Switch
                checked={draft.enabled && connectionValid}
                disabled={busy || !connectionValid}
                onChange={event => change('enabled', event.target.checked)}
              />
            }
            label="Enable online discovery call booking"
          />
        )}
        {!discoveryActive && !connectionValid && (
          <Typography color="text.secondary" variant="body2" role="status">
            {!settings.hasApiKey && !apiKey
              ? 'Add an API key and test the connection to enable discovery calls.'
              : savedOptions.isFetching && !apiKey
                ? 'Checking the saved Cliniko connection…'
                : 'Test the Cliniko connection successfully to enable discovery calls.'}
          </Typography>
        )}
        {draft.enabled && connectionValid && (
          <>
            <Typography color="text.secondary">
              Choose the dedicated business, practitioner and appointment type. The appointment type
              must reserve the call and administration time together.
            </Typography>
            {!options && savedOptions.isFetching && (
              <Typography role="status" variant="body2">
                Loading Cliniko options…
              </Typography>
            )}
            {!options && savedOptions.isError && !apiKey && (
              <Alert severity="warning">{savedOptions.error.message}</Alert>
            )}
            {select('business', 'Business', options?.businesses ?? [])}
            {select('practitioner', 'Practitioner', options?.practitioners ?? [])}
            {select('service', 'Appointment type', options?.services ?? [])}
            <Stack direction={{ sm: 'row', xs: 'column' }} spacing={2}>
              <TextField
                fullWidth
                label="Call minutes"
                type="number"
                value={draft.callMinutes}
                disabled={busy}
                onChange={event => change('callMinutes', Number(event.target.value))}
              />
              <TextField
                fullWidth
                label="Admin minutes"
                type="number"
                value={draft.adminMinutes}
                disabled={busy}
                onChange={event => change('adminMinutes', Number(event.target.value))}
              />
            </Stack>
            <ClinikoBookingGuide />
          </>
        )}
      </SettingsSection>
      <SettingsSection
        icon={FactCheckOutlined}
        title="3. Validate and activate"
        description="Test the configuration before saving or activating connected features."
      >
        {check?.checks.map(item => (
          <Alert
            key={item.label}
            severity={
              item.status === 'pass' ? 'success' : item.status === 'fail' ? 'error' : 'warning'
            }
          >
            <strong>{item.label}</strong>
            <br />
            {item.detail}
          </Alert>
        ))}
        {error && <Alert severity="error">{error}</Alert>}
        <Stack
          direction={{ sm: 'row', xs: 'column' }}
          spacing={1}
          sx={{ justifyContent: 'flex-end' }}
        >
          <Button
            variant="outlined"
            disabled={busy || (!apiKey && !settings.hasApiKey)}
            onClick={() => void test()}
          >
            Test configuration
          </Button>
          <Button
            variant="contained"
            disabled={busy || !tested}
            onClick={() => askToConfirm('save')}
            startIcon={<SaveOutlined />}
          >
            {draft.enabled ? 'Save and activate' : 'Save settings'}
          </Button>
        </Stack>
      </SettingsSection>
      <Divider />
      <Stack
        direction={{ sm: 'row', xs: 'column' }}
        spacing={2}
        sx={{ alignItems: { sm: 'center', xs: 'stretch' }, justifyContent: 'space-between' }}
      >
        <Stack spacing={0.5}>
          <Typography sx={{ fontWeight: 700 }}>Reset Cliniko configuration</Typography>
          <Typography color="text.secondary" variant="body2">
            Remove the saved connection and discovery call settings.
          </Typography>
        </Stack>
        <Button
          color="error"
          variant="outlined"
          disabled={busy}
          onClick={() => askToConfirm('clear-settings')}
          startIcon={<DeleteOutlined />}
          sx={{ flexShrink: 0 }}
        >
          Clear all settings
        </Button>
      </Stack>
      {confirm && (
        <ClinikoSettingsConfirmation
          action={confirm}
          busy={busy}
          error={error}
          onCancel={() => setConfirm(null)}
          onConfirm={(password, factor) => void save(password, factor)}
        />
      )}
    </Stack>
  );
};

export const ClinikoSettings = () => {
  const query = useQuery({
    gcTime: 0,
    queryFn: () => request<{ settings: Settings }>(url),
    queryKey,
    retry: false,
  });
  if (query.isError) return <Alert severity="error">{query.error.message}</Alert>;
  if (!query.data) return <Typography role="status">Loading Cliniko settings…</Typography>;
  return <SettingsForm key={query.data.settings.revision} settings={query.data.settings} />;
};
