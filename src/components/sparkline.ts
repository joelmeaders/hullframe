import { html, css } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, empty, trend, bounds } from '../internal/instrument';
/** Compact history with a dashed reference threshold. */
export class TSparkline extends HullframeElement {
  static properties = { label: {}, values: { attribute: false }, threshold: { type: Number } };
  label = 'Trend';
  values: number[] = [];
  threshold?: number;
  static styles = [
    ...instrumentStyles,
    css`
      :host {
        display: inline-block;
        width: 12rem;
        vertical-align: middle;
      }
    `,
  ];
  render() {
    const latest = this.values.at(-1);
    if (latest === undefined) return empty(this.label);
    const { min, max } = bounds(this.values);
    if (!Number.isFinite(min)) return empty(this.label);
    const delta = latest - this.values[0];
    return html`<figure>
      <figcaption>
        ${this.label}<strong>${latest} ${delta > 0 ? '↑' : delta < 0 ? '↓' : '→'}</strong>
      </figcaption>
      ${trend(this.values, this.threshold, { min, max })}
      <small
        >${delta > 0 ? 'Up' : delta < 0 ? 'Down' : 'Unchanged'} ${Math.abs(delta)} · ${min} to
        ${max}${this.threshold === undefined ? '' : ' · Limit ' + this.threshold}</small
      >
    </figure>`;
  }
}
if (!customElements.get('t-sparkline')) customElements.define('t-sparkline', TSparkline);
declare global {
  interface HTMLElementTagNameMap {
    't-sparkline': TSparkline;
  }
}
