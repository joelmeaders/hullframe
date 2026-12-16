import { css } from 'lit';
import { AxisControl } from '../internal/axis-control';
/** Two-axis stick with optional return to center.
 * @csspart pad - Pointer area.
 * @csspart handle - Current position.
 * @fires {CustomEvent<{x:number;y:number}>} t-input - Live position.
 * @fires {CustomEvent<{x:number;y:number}>} t-change - Committed position.
 */
export class TJoystick extends AxisControl {
  static properties = {
    ...AxisControl.properties,
    autoCenter: { type: Boolean, attribute: 'auto-center' },
  };
  label = 'Stick';
  autoCenter = false;
  protected get spring() {
    return this.autoCenter;
  }
  static styles = [
    ...AxisControl.styles,
    css`
      .pad {
        border-radius: 50%;
        background-image: none;
      }
      .point {
        border-radius: 50%;
        background: var(--t-accent);
        box-shadow: 0 0 0 4px var(--t-bg);
      }
      .track {
        inset: 18%;
      }
    `,
  ];
}
if (!customElements.get('t-joystick')) customElements.define('t-joystick', TJoystick);
declare global {
  interface HTMLElementTagNameMap {
    't-joystick': TJoystick;
  }
}
