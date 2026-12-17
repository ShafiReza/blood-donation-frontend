'use client';

import { Field, Select } from '@/components/ui/input';
import { BD_DISTRICTS, getUpazilas } from '@/lib/bd-locations';

interface Props {
  district: string;
  upazila: string;
  onChange: (district: string, upazila: string) => void;
  errors?: { district?: string; upazila?: string };
  districtLabel?: string;
  upazilaLabel?: string;
  optional?: boolean;
  idPrefix?: string;
}

export function LocationSelect({ district, upazila, onChange, errors, districtLabel = 'District', upazilaLabel = 'Upazila', optional, idPrefix = 'loc' }: Props) {
  const upazilas = getUpazilas(district);
  return (
    <>
      <Field label={districtLabel} error={errors?.district} htmlFor={`${idPrefix}-district`}>
        <Select id={`${idPrefix}-district`} value={district} onChange={(e) => onChange(e.target.value, '')} aria-invalid={!!errors?.district}>
          <option value="">{optional ? 'Any district' : 'Select district'}</option>
          {BD_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </Select>
      </Field>
      <Field label={upazilaLabel} error={errors?.upazila} htmlFor={`${idPrefix}-upazila`}>
        <Select id={`${idPrefix}-upazila`} value={upazila} onChange={(e) => onChange(district, e.target.value)} disabled={!district} aria-invalid={!!errors?.upazila}>
          <option value="">{optional ? 'Any upazila' : 'Select upazila'}</option>
          {upazilas.map((u) => <option key={u} value={u}>{u}</option>)}
        </Select>
      </Field>
    </>
  );
}
