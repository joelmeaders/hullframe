import { html } from 'lit';
import { FormControl, fieldStyles } from '../internal/form-control';
import { submitOnEnter } from '../internal/implicit-submit';
/** Duration in hours, minutes and seconds with optional milliseconds.
 * @csspart input - Duration text.
 * @fires input - Edited duration.
 * @fires change - Committed duration.
 */
export class TDurationInput extends FormControl {
  label = 'Duration';
  static styles = fieldStyles;
  /** Parsed duration or null when empty or invalid. */
  get milliseconds(): number | null {
    const match = /^([0-9]+):([0-5][0-9]):([0-5][0-9])(?:\.([0-9]{1,3}))?$/.exec(this.value);
    if (!match) return null;
    const total =
      (Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])) * 1000 +
      Number((match[4] ?? '').padEnd(3, '0'));
    return Number.isSafeInteger(total) ? total : null;
  }
  protected syncForm() {
    this.control?.setCustomValidity(
      this.value && this.milliseconds === null
        ? 'Use hours:minutes:seconds, for example 01:30:00.250.'
        : '',
    );
    super.syncForm();
  }
  render() {
    return html`<label for="duration" class="label">${this.label} (hh:mm:ss.sss)</label>
      <input
        id="duration"
        part="input"
        placeholder="00:00:00.000"
        .value=${this.value}
        ?disabled=${this.isDisabled}
        ?required=${this.required}
        aria-invalid=${String(this.hasVisibleError)}
        aria-describedby="help"
        @keydown=${(e: KeyboardEvent) => submitOnEnter(e, this.form)}
        @input=${this.handleInput}
        @change=${this.handleChange}
      />
      ${this.renderDescription()}`;
  }
}
if (!customElements.get('t-duration-input'))
  customElements.define('t-duration-input', TDurationInput);
declare global {
  interface HTMLElementTagNameMap {
    't-duration-input': TDurationInput;
  }
}
