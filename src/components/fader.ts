import { css } from 'lit';
import { TRange } from './range';
/** A horizontal or vertical mixing slider.
 * @csspart input - Native slider.
 * @fires input - Live string value.
 * @fires change - Committed adjustment.
 */
export class TFader extends TRange {
  static properties = { ...TRange.properties, vertical: { type: Boolean, reflect: true } };
  label = 'Volume';
  vertical = false;
  static styles = [
    ...TRange.styles,
    css`
      :host {
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .label {
        flex-wrap: wrap;
      }
      input {
        accent-color: var(--t-accent);
        padding: 0;
        cursor: pointer;
      }
      :host([vertical]) input {
        writing-mode: vertical-lr;
        direction: rtl;
        height: 11rem;
        width: 2.5rem;
        margin-inline: auto;
      }
    `,
  ];
}
if (!customElements.get('t-fader')) customElements.define('t-fader', TFader);
declare global {
  interface HTMLElementTagNameMap {
    't-fader': TFader;
  }
}
