import { html, css, svg } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, clamp } from '../internal/instrument';
/** Five bars with a numeric reading and connection quality. */
export class TSignalStrength extends HullframeElement {
  static properties = { label: {}, value: { type: Number } };
  label = 'Signal';
  value = 0;
  static styles = [
    ...instrumentStyles,
    css`
      :host {
        display: inline-block;
      }
      svg {
        width: 3rem;
        flex: none;
      }
    `,
  ];
  render() {
    const value = clamp(this.value, 0, 100);
    return html`<span class="row"
      ><svg viewBox="0 0 51 32" aria-hidden="true">
        ${[1, 2, 3, 4, 5].map((n) => svg`<rect x=${n * 10 - 9} y=${31 - n * 6} width="7" height=${n * 6} stroke="currentColor" fill=${Math.ceil(value / 20) >= n ? 'currentColor' : 'none'}/>`)}
      </svg>
      ${this.label}
      <b
        >${value}% ·
        ${value === 0 ? 'Offline' : value <= 40 ? 'Weak' : value <= 70 ? 'Fair' : 'Strong'}</b
      ></span
    >`;
  }
}
if (!customElements.get('t-signal-strength'))
  customElements.define('t-signal-strength', TSignalStrength);
declare global {
  interface HTMLElementTagNameMap {
    't-signal-strength': TSignalStrength;
  }
}
