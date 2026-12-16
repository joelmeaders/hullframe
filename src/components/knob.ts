import { css } from 'lit';
import { Rotary } from '../internal/rotary';
/** Compact rotary adjustment. Use step="any" for continuous values.
 * @csspart face - Rotary pointer surface.
 * @csspart input - Native range.
 * @fires input - Live string value.
 * @fires change - Committed adjustment.
 */
export class TKnob extends Rotary {
  label = 'Gain';
  static styles = [
    ...Rotary.styles,
    css`
      .face {
        width: min(100%, 5rem);
      }
      :host {
        max-width: 12rem;
      }
    `,
  ];
}
if (!customElements.get('t-knob')) customElements.define('t-knob', TKnob);
declare global {
  interface HTMLElementTagNameMap {
    't-knob': TKnob;
  }
}
