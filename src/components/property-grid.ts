import { html, nothing } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { repeat } from 'lit/directives/repeat.js';
export interface PropertyField {
  key: string;
  label: string;
  value: string | number | boolean;
  options?: string[];
  readonly?: boolean;
  min?: number;
  max?: number;
}
/** Edit named text, numeric, choice and boolean values.
 * @fires {CustomEvent<PropertyField>} t-edit - The updated field.
 */
export class TPropertyGrid extends HullframeElement {
  static styles = productivityStyles;
  static properties = { fields: { attribute: false }, label: {} };
  label = 'Properties';
  /** Each key identifies one field. The value determines its control type. */
  fields: PropertyField[] = [];
  private edit(field: PropertyField, e: Event) {
    const input = e.target as HTMLInputElement;
    if (!input.reportValidity()) {
      input.value = String(field.value);
      return;
    }
    const value =
      typeof field.value === 'boolean'
        ? input.checked
        : typeof field.value === 'number'
          ? input.valueAsNumber
          : input.value;
    const next = { ...field, value };
    this.fields = this.fields.map((f) => (f === field ? next : f));
    this.emit('t-edit', next);
  }
  render() {
    return html`<fieldset class="stack">
      <legend>${this.label}</legend>
      ${repeat(
        this.fields,
        (f) => f.key,
        (f) =>
          html`<label class="row"
            >${f.label}
            ${
              typeof f.value === 'boolean'
                ? html`<input
                    type="checkbox"
                    .checked=${f.value}
                    ?disabled=${f.readonly}
                    @change=${(e: Event) => this.edit(f, e)}
                  />`
                : f.options
                  ? html`<select ?disabled=${f.readonly} @change=${(e: Event) => this.edit(f, e)}>
                      ${f.options.map((v) => html`<option .selected=${v === f.value}>${v}</option>`)}
                    </select>`
                  : html`<input
                      type=${typeof f.value === 'number' ? 'number' : 'text'}
                      step=${typeof f.value === 'number' ? 'any' : nothing}
                      ?required=${typeof f.value === 'number'}
                      min=${f.min ?? nothing}
                      max=${f.max ?? nothing}
                      .value=${String(f.value)}
                      ?readonly=${f.readonly}
                      @change=${(e: Event) => this.edit(f, e)}
                    />`
            }</label
          >`,
      )}
      ${this.fields.length ? nothing : 'No properties'}
    </fieldset>`;
  }
}
if (!customElements.get('t-property-grid')) customElements.define('t-property-grid', TPropertyGrid);
declare global {
  interface HTMLElementTagNameMap {
    't-property-grid': TPropertyGrid;
  }
}
