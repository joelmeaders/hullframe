import { html, css, type PropertyValues } from 'lit';
import { live } from 'lit/directives/live.js';
import { FormControl, fieldStyles } from '../internal/form-control';
import { submitOnEnter } from '../internal/implicit-submit';
/** Single-field PIN or one-time code. Paste keeps digits and leading zeros.
 * @csspart input - Numeric text field.
 * @fires input - Edited digit string.
 * @fires change - Committed code.
 */
export class TPinInput extends FormControl {
  static properties = { length: { type: Number }, masked: { type: Boolean } };
  label = 'One-time code';
  length = 6;
  masked = false;
  static styles = [
    ...fieldStyles,
    css`
      input {
        letter-spacing: 0.25em;
        font-variant-numeric: tabular-nums;
      }
    `,
  ];
  private get count() {
    return Number.isInteger(this.length) && this.length > 0 ? this.length : 6;
  }
  private digits(text: string) {
    return text.replace(/[^0-9]/g, '').slice(0, this.count);
  }
  protected willUpdate(_changes: PropertyValues) {
    this.value = this.digits(this.value ?? '');
  }
  private paste(e: ClipboardEvent) {
    if (this.isDisabled || !e.clipboardData) return;
    e.preventDefault();
    const input = e.target as HTMLInputElement;
    const digits = this.digits(e.clipboardData.getData('text/plain'));
    if (!digits) return;
    input.setRangeText(digits, input.selectionStart ?? 0, input.selectionEnd ?? 0, 'end');
    input.value = this.digits(input.value);
    input.dispatchEvent(new Event('input'));
  }
  render() {
    return html`<label for="code" class="label">${this.label} (${this.count} digits)</label>
      <input
        id="code"
        part="input"
        type=${this.masked ? 'password' : 'text'}
        inputmode="numeric"
        autocomplete=${this.masked ? 'off' : 'one-time-code'}
        pattern=${'[0-9]{' + this.count + '}'}
        maxlength=${this.count}
        .value=${live(this.value)}
        ?disabled=${this.isDisabled}
        ?required=${this.required}
        aria-invalid=${String(this.hasVisibleError)}
        aria-describedby="help"
        @keydown=${(e: KeyboardEvent) => submitOnEnter(e, this.form)}
        @paste=${this.paste}
        @input=${(e: Event) => {
          const input = e.target as HTMLInputElement;
          const clean = this.digits(input.value);
          if (input.value !== clean) input.value = clean;
          this.handleInput(e);
        }}
        @change=${this.handleChange}
      />
      ${this.renderDescription()}`;
  }
}
if (!customElements.get('t-pin-input')) customElements.define('t-pin-input', TPinInput);
declare global {
  interface HTMLElementTagNameMap {
    't-pin-input': TPinInput;
  }
}
