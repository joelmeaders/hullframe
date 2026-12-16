import { AxisControl } from '../internal/axis-control';
/** Set two coordinates between -100 and 100.
 * @csspart pad - Pointer area.
 * @csspart handle - Current position.
 * @fires {CustomEvent<{x:number;y:number}>} t-input - Live position.
 * @fires {CustomEvent<{x:number;y:number}>} t-change - Committed position.
 */
export class TXYPad extends AxisControl {
  label = 'Position';
}
if (!customElements.get('t-xy-pad')) customElements.define('t-xy-pad', TXYPad);
declare global {
  interface HTMLElementTagNameMap {
    't-xy-pad': TXYPad;
  }
}
