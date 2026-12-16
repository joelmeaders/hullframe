import { html, css } from 'lit';
import { FormControl, fieldStyles } from '../internal/form-control';
/** Record a shortcut while the field has focus. Tab and Escape retain their native behavior.
 * @csspart input - Shortcut recorder.
 * @fires input - New or cleared shortcut.
 * @fires change - Committed shortcut.
 */
export class THotkeyInput extends FormControl {
  static properties = { reserved: { attribute: false } };
  label = 'Shortcut';
  help = 'Press a key combination. Backspace or Delete clears it. Tab leaves the field.';
  /** Shortcuts the application already uses. */
  reserved: string[] = [];
  private feedback = '';
  static styles = [
    ...fieldStyles,
    css`
      button {
        min-height: 32px;
        margin-top: 6px;
        color: var(--t-accent);
        background: var(--t-bg);
        border: 1px solid var(--t-control-border);
      }
    `,
  ];
  protected syncForm() {
    super.syncForm();
    if (this.isDisabled || !this.control || this.error || this.customValidationMessage) return;
    const conflict = this.reserved.some(
      (key) => this.value && key.toLowerCase() === this.value.toLowerCase(),
    );
    if (conflict)
      this.internals.setValidity({ customError: true }, 'Shortcut already in use.', this.control);
    else if (!this.value && this.required)
      this.internals.setValidity({ valueMissing: true }, 'Enter a shortcut.', this.control);
  }
  private record(value: string) {
    if (this.isDisabled) return;
    this.feedback = '';
    if (value && this.reserved.some((key) => key.toLowerCase() === value.toLowerCase())) {
      this.feedback = value + ' is already in use.';
      this.requestUpdate();
      return;
    }
    if (this.value === value) {
      this.requestUpdate();
      return;
    }
    this.control!.value = value;
    this.control!.dispatchEvent(new Event('input'));
    this.control!.dispatchEvent(new Event('change'));
  }
  private capture(e: KeyboardEvent) {
    if (
      e.isComposing ||
      e.repeat ||
      this.isDisabled ||
      [
        'Tab',
        'Escape',
        'Control',
        'Meta',
        'Alt',
        'Shift',
        'AltGraph',
        'Dead',
        'Unidentified',
      ].includes(e.key)
    )
      return;
    e.preventDefault();
    const keys = [];
    if (e.ctrlKey) keys.push('Ctrl');
    if (e.altKey) keys.push('Alt');
    if (e.shiftKey) keys.push('Shift');
    if (e.metaKey) keys.push('Meta');
    if (!keys.length && ['Backspace', 'Delete'].includes(e.key)) return this.record('');
    keys.push(e.key === ' ' ? 'Space' : e.key.length === 1 ? e.key.toUpperCase() : e.key);
    this.record(keys.join('+'));
  }
  render() {
    return html`<label for="key" class="label">${this.label}</label>
      <input
        readonly
        id="key"
        part="input"
        .value=${this.value}
        ?disabled=${this.isDisabled}
        aria-required=${String(!!this.required)}
        aria-describedby="help feedback"
        aria-invalid=${String(this.hasVisibleError)}
        @keydown=${this.capture}
        @input=${this.handleInput}
        @change=${this.handleChange}
      />
      <button type="button" ?disabled=${this.isDisabled} @click=${() => this.record('')}>
        Clear ${this.label}
      </button>
      ${this.renderDescription()}<span id="feedback" role="status">${this.feedback}</span>`;
  }
}
if (!customElements.get('t-hotkey-input')) customElements.define('t-hotkey-input', THotkeyInput);
declare global {
  interface HTMLElementTagNameMap {
    't-hotkey-input': THotkeyInput;
  }
}
