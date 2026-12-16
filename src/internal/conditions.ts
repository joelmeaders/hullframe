import { html } from 'lit';
export interface QueryField {
  key: string;
  label: string;
  operators: string[];
}
export interface Condition {
  field: string;
  operator: string;
  value: string;
}
export function conditionRow(
  fields: QueryField[],
  rule: Condition,
  change: (next: Condition) => void,
) {
  const field = fields.find((f) => f.key === rule.field);
  return html`<div class="row">
    <label
      >Field<select
        @change=${(e: Event) => {
          const next = fields[(e.target as HTMLSelectElement).selectedIndex];
          change({ field: next.key, operator: next.operators[0], value: '' });
        }}
      >
        ${fields.map((f) => html`<option value=${f.key} .selected=${field === f}>${f.label}</option>`)}
      </select></label
    >
    <label
      >Operator<select
        @change=${(e: Event) => change({ ...rule, operator: (e.target as HTMLSelectElement).value })}
      >
        ${field?.operators.map((o) => html`<option .selected=${o === rule.operator}>${o}</option>`)}
      </select></label
    >
    <label
      >Value<input
        .value=${rule.value}
        @input=${(e: Event) => change({ ...rule, value: (e.target as HTMLInputElement).value })}
    /></label>
  </div>`;
}
export function firstCondition(fields: QueryField[]): Condition {
  return { field: fields[0].key, operator: fields[0].operators[0], value: '' };
}
