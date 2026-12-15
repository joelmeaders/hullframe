import { html } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, empty, bounds, trace, grid } from '../internal/instrument';
/** Signal amplitude from signed samples. Replace samples with each recording window. */
export class TWaveform extends HullframeElement {
  static properties = { label: {}, samples: { attribute: false }, rate: { type: Number } };
  label = 'Signal';
  samples: number[] = [];
  /** Samples per second. Omit for a sample count only. */
  rate = 0;
  static styles = instrumentStyles;
  render() {
    if (!this.samples.length) return empty(this.label);
    const { min, max } = bounds(this.samples);
    if (!Number.isFinite(min)) return empty(this.label);
    const peak = Math.max(Math.abs(min), Math.abs(max));
    const scale = peak || 1;
    return html`<figure>
      <figcaption>${this.label}<strong>Peak ${Number(peak.toPrecision(4))}</strong></figcaption>
      <svg viewBox="-2 -3 484 166" aria-hidden="true">
        ${grid}
        <path
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          d=${trace(this.samples, 480, 160, -scale, scale)}
        />
      </svg>
      <small
        >${this.samples.length}
        samples${this.rate > 0 ? ' · ' + this.rate + ' Hz · ' + (this.samples.length / this.rate).toFixed(3) + ' s' : ''}</small
      >
    </figure>`;
  }
}
if (!customElements.get('t-waveform')) customElements.define('t-waveform', TWaveform);
declare global {
  interface HTMLElementTagNameMap {
    't-waveform': TWaveform;
  }
}
