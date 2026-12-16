import { html, css, nothing, type PropertyValues } from 'lit';
import { FormControl, fieldStyles } from '../internal/form-control';
import { submitOnEnter } from '../internal/implicit-submit';
/** Numeric quantity with a selectable unit. A named control submits name and name-unit.
 * @csspart input - Numeric field.
 * @csspart unit - Unit selector.
 * @fires input - Edited number or changed unit.
 * @fires change - Committed quantity or changed unit.
 * @fires {CustomEvent<{unit:string;value:string}>} t-unit - New unit and unchanged numeric string.
 */
export class TUnitInput extends FormControl {
  static properties = { units: { attribute: false }, unit: {}, min: {}, max: {}, step: {} };
  label = 'Quantity';
  units: string[] = ['m', 'km'];
  unit = '';
  min?: string;
  max?: string;
  step = 'any';
  private initialUnit = '';
  static styles = [
    ...fieldStyles,
    css`
      .quantity {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .quantity > * {
        min-width: 0;
        flex: 1 1 7rem;
      }
      .quantity select {
        flex-basis: 5rem;
      }
    `,
  ];
  protected willUpdate() {
    if (!this.units.includes(this.unit)) this.unit = this.units[0] ?? '';
  }
  protected firstUpdated() {
    super.firstUpdated();
    this.initialUnit = this.unit;
  }
  protected updated(changes: PropertyValues) {
    if (this.control && this.control.value !== this.value) this.value = this.control.value;
    super.updated(changes);
  }
  formResetCallback() {
    this.unit = this.initialUnit;
    super.formResetCallback();
  }
  protected syncForm() {
    super.syncForm();
    if (!this.isDisabled && this.name && this.unit) {
      const data = new FormData();
      data.append(this.name, this.value);
      data.append(this.name + '-unit', this.unit);
      this.internals.setFormValue(data);
    }
  }
  private changeUnit(e: Event) {
    e.stopPropagation();
    this.unit = (e.target as HTMLSelectElement).value;
    this.syncForm();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.emit('t-unit', { unit: this.unit, value: this.value });
  }
  render() {
    return html`<label for="quantity" class="label">${this.label}</label>
      <div class="quantity">
        <input
          type="number"
          id="quantity"
          part="input"
          .value=${this.value}
          min=${this.min ?? nothing}
          max=${this.max ?? nothing}
          step=${this.step}
          ?required=${this.required}
          ?disabled=${this.isDisabled}
          aria-invalid=${String(this.hasVisibleError)}
          aria-describedby="help"
          @keydown=${(e: KeyboardEvent) => submitOnEnter(e, this.form, 'number')}
          @input=${this.handleInput}
          @change=${this.handleChange}
        />
        <select
          part="unit"
          aria-label=${this.label + ' unit'}
          ?disabled=${this.isDisabled || !this.units.length}
          @input=${this.changeUnit}
          @change=${this.handleChange}
        >
          ${this.units.map((u) => html`<option .selected=${u === this.unit}>${u}</option>`)}
        </select>
      </div>
      ${this.renderDescription()}`;
  }
}
if (!customElements.get('t-unit-input')) customElements.define('t-unit-input', TUnitInput);
declare global {
  interface HTMLElementTagNameMap {
    't-unit-input': TUnitInput;
  }
}
