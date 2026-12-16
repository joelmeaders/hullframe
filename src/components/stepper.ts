import { css } from 'lit';
import { TNumberInput } from './number-input';
/** Compact numeric entry with bounded native steps.
 * @slot start - Optional prefix.
 * @slot end - Optional suffix.
 * @csspart control - Input row.
 * @csspart input - Numeric field.
 * @csspart stepper - Step actions.
 * @csspart decrease - Subtract one step.
 * @csspart increase - Add one step.
 * @fires input - Live numeric string.
 * @fires change - Committed value.
 */
export class TStepper extends TNumberInput {
  label = 'Quantity';
  static styles = [
    ...TNumberInput.styles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 4px;
        align-items: center;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      label,
      .help {
        grid-column: 1/-1;
      }
      .help {
        grid-row: 3;
      }
      .stepper {
        margin: 0;
        gap: 4px;
        grid-column: 2;
        grid-row: 2;
      }
      input {
        min-height: 34px;
        padding: 5px;
      }
    `,
  ];
}
if (!customElements.get('t-stepper')) customElements.define('t-stepper', TStepper);
declare global {
  interface HTMLElementTagNameMap {
    't-stepper': TStepper;
  }
}
