import { FieldFrame } from './FieldFrame';
import type { ValueFieldProps } from './attributeFieldTypes';
import { ResizableTextArea } from '../field/ResizableTextArea';

export const LongTextAttributeField = ({ definition, value, onChange, error, disabled }: ValueFieldProps<string>) => (
  <FieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
    <ResizableTextArea label={definition.label} value={value} onChange={onChange} maxLength={definition.maxLength ?? undefined} disabled={disabled} invalid={Boolean(error)} />
  </FieldFrame>
);
