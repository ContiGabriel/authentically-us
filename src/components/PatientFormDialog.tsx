import { translateError } from '../i18n/translateError';
import { useClientFormQuery, useSubmitClientFormMutation } from '../queries/clientSpaceQueries';
import { ApiError } from '../services/apiClient';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type {
  ClientForm,
  ClientFormQuestion,
  ClientFormSubmission,
} from '../services/patientService/spaceInterfaces';
import type { SubmitEvent } from 'react';

const FormQuestion = ({
  invalid,
  question,
}: {
  invalid: boolean;
  question: ClientFormQuestion;
}) => {
  const { t } = useTranslation();
  const descriptionId = useId();
  if ('options' in question) {
    const multiple = question.type === 'checkboxes';
    const options = question.options.map((option, index) => (
      <FormControlLabel
        control={multiple ? <Checkbox /> : <Radio required={question.required} />}
        key={option}
        label={option}
        name={question.id}
        value={String(index)}
      />
    ));
    return (
      <FormControl
        aria-describedby={invalid ? descriptionId : undefined}
        component="fieldset"
        error={invalid}
      >
        <FormLabel component="legend" required={question.required}>
          {question.label}
        </FormLabel>
        {multiple ? (
          <FormGroup>{options}</FormGroup>
        ) : (
          <RadioGroup defaultValue={question.required ? undefined : ''} name={question.id}>
            {options}
            {!question.required && (
              <FormControlLabel
                control={<Radio />}
                label={t('clientSpace.formNoAnswer')}
                value=""
              />
            )}
          </RadioGroup>
        )}
        {invalid && (
          <FormHelperText id={descriptionId}>
            {t('clientSpace.formSelectAtLeastOne')}
          </FormHelperText>
        )}
      </FormControl>
    );
  }

  return (
    <TextField
      fullWidth
      label={question.label}
      minRows={question.type === 'paragraph' ? 3 : undefined}
      multiline={question.type === 'paragraph'}
      name={question.id}
      required={question.required}
      slotProps={{
        htmlInput: { maxLength: question.type === 'date' ? undefined : 255 },
        inputLabel: { shrink: question.type === 'date' ? true : undefined },
      }}
      type={question.type === 'date' ? 'date' : 'text'}
    />
  );
};

export const PatientFormDialog = ({
  form,
  onClose,
  onComplete,
}: {
  form: ClientForm;
  onClose: (refresh?: boolean) => void;
  onComplete: () => void;
}) => {
  const { t } = useTranslation();
  const titleId = useId();
  const formId = useId();
  const details = useClientFormQuery(form.id);
  const submit = useSubmitClientFormMutation();
  const [invalid, setInvalid] = useState<string[]>([]);
  const error = details.error ?? submit.error;
  const mustReopen = error instanceof ApiError && [404, 409].includes(error.status);
  const fields = details.data;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!fields || submit.isPending || mustReopen) return;
    const values = new FormData(event.currentTarget);
    const answers: ClientFormSubmission['answers'] = {};
    const missing = [];
    for (const question of fields.sections.flatMap(section => section.questions)) {
      if ('options' in question) {
        const selected = values
          .getAll(question.id)
          .filter(value => value !== '')
          .map(Number);
        answers[question.id] = selected;
        if (question.required && !selected.length) missing.push(question.id);
      } else {
        answers[question.id] = String(values.get(question.id) ?? '');
      }
    }
    setInvalid(missing);
    if (!missing.length)
      submit.mutate(
        { id: form.id, submission: { answers, version: fields.version } },
        { onSuccess: onComplete },
      );
  };

  return (
    <Dialog
      aria-labelledby={titleId}
      fullWidth
      maxWidth="sm"
      onClose={() => {
        if (!submit.isPending) onClose(mustReopen);
      }}
      open
      scroll="paper"
    >
      <DialogTitle id={titleId}>{form.name || t('clientSpace.patientForm')}</DialogTitle>
      <DialogContent dividers>
        {details.isPending && <Typography role="status">{t('clientSpace.loading')}</Typography>}
        {details.error && (
          <Alert severity="error">{translateError(t, details.error.message)}</Alert>
        )}
        {fields && (
          <Stack component="form" id={formId} onSubmit={handleSubmit} spacing={3}>
            <Stack
              component="fieldset"
              disabled={submit.isPending || mustReopen}
              spacing={3}
              sx={{ border: 0, m: 0, minWidth: 0, p: 0 }}
            >
              {fields.sections.map(section => (
                <Stack component="section" key={section.id} spacing={2}>
                  {section.name && (
                    <Typography component="h3" variant="h6">
                      {section.name}
                    </Typography>
                  )}
                  {section.description && (
                    <Typography color="text.secondary" sx={{ whiteSpace: 'pre-line' }}>
                      {section.description}
                    </Typography>
                  )}
                  {section.questions.map(question => (
                    <FormQuestion
                      invalid={invalid.includes(question.id)}
                      key={question.id}
                      question={question}
                    />
                  ))}
                </Stack>
              ))}
            </Stack>
            {submit.error && (
              <Alert severity="error">{translateError(t, submit.error.message)}</Alert>
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button disabled={submit.isPending} onClick={() => onClose(mustReopen)}>
          {t('clientSpace.closeForm')}
        </Button>
        {fields && (
          <Button
            disabled={submit.isPending || mustReopen}
            form={formId}
            type="submit"
            variant="contained"
          >
            {t(submit.isPending ? 'clientSpace.formSubmitting' : 'clientSpace.formSubmit')}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
