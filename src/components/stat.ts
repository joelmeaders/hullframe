import { html, css } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, trend } from '../internal/instrument';
/** Current metric with change from a previous value and optional history. */
export class TStat extends HullframeElement {
  static properties = {
    label: {},
    value: { type: Number },
    previous: { type: Number },
    unit: {},
    history: { attribute: false },
  };
  label = 'Metric';
  value = 0;
  previous?: number;
  unit = '';
  history: number[] = [];
  static styles = [
    ...instrumentStyles,
    css`
      strong {
        display: block;
        font-size: 1.85em;
        line-height: 1.25;
      }
      svg {
        max-height: 54px;
      }
    `,
  ];
  render() {
    const delta = this.value - (this.previous ?? this.value);
    return html`<figure>
      <figcaption>${this.label}</figcaption>
      <strong>${this.value} ${this.unit}</strong>
      ${this.previous === undefined ? '' : html`<small>${delta > 0 ? '+' : ''}${Number(delta.toFixed(6))} from ${this.previous} ${this.unit}</small>`}
      ${this.history.length ? trend(this.history) : ''}
    </figure>`;
  }
}
if (!customElements.get('t-stat')) customElements.define('t-stat', TStat);
declare global {
  interface HTMLElementTagNameMap {
    't-stat': TStat;
  }
}
