import { html } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
/** Persistent two-state action.
 * @slot - Action label.
 * @csspart button - Pressed-state button.
 * @fires {CustomEvent<{pressed:boolean}>} t-change - New pressed state.
 */
export class TToggleButton extends HullframeElement {
  static styles = productivityStyles;
  static properties = {
    label: {},
    pressed: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };
  label = 'Toggle';
  pressed = false;
  disabled = false;
  render() {
    return html`<button
      part="button"
      aria-pressed=${String(this.pressed)}
      ?disabled=${this.disabled}
      @click=${() => {
        this.pressed = !this.pressed;
        this.emit('t-change', { pressed: this.pressed });
      }}
    >
      <span aria-hidden="true">${this.pressed ? '[×]' : '[ ]'}</span> <slot>${this.label}</slot>
    </button>`;
  }
}
if (!customElements.get('t-toggle-button')) customElements.define('t-toggle-button', TToggleButton);
declare global {
  interface HTMLElementTagNameMap {
    't-toggle-button': TToggleButton;
  }
}
