import { Rotary } from '../internal/rotary';
/** Rotary gauge with a native range alternative.
 * @csspart face - Rotary pointer surface.
 * @csspart input - Native range.
 * @fires input - Live string value.
 * @fires change - Committed adjustment.
 */
export class TDial extends Rotary {
  label = 'Level';
}
if (!customElements.get('t-dial')) customElements.define('t-dial', TDial);
declare global {
  interface HTMLElementTagNameMap {
    't-dial': TDial;
  }
}
