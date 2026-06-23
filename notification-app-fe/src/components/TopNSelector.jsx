/**
 * TopNSelector - lets users choose how many top priority notifications to display.
 */

import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';

const options = [5, 10, 15, 20];

export function TopNSelector({ value, onChange }) {
  return (
    <FormControl size="small" sx={{ minWidth: 120 }}>
      <InputLabel id="top-n-label">Top N</InputLabel>
      <Select
        labelId="top-n-label"
        value={value}
        label="Top N"
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((n) => (
          <MenuItem key={n} value={n}>
            Top {n}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
