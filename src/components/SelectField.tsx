import { bookingControlLabelSx } from '../theme/bookingStyles';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import Select from '@mui/material/Select';
import { useId } from 'react';
import type { SelectProps } from '@mui/material';

type SelectFieldProps = { label: string } & Pick<
  SelectProps<string>,
  'children' | 'defaultValue' | 'disabled' | 'name' | 'onChange' | 'required' | 'value'
>;

export const SelectField = ({ disabled, label, required, ...props }: SelectFieldProps) => {
  const id = useId();

  return (
    <FormControl disabled={disabled} required={required} sx={{ gap: '.3rem' }} variant="outlined">
      <FormLabel id={`${id}-label`} required={false} sx={bookingControlLabelSx}>
        {label}
      </FormLabel>
      <Select<string> displayEmpty id={id} labelId={`${id}-label`} {...props} />
    </FormControl>
  );
};
