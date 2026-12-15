import { html, svg } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, bounds, empty, clamp } from '../internal/instrument';
/** Frequency distribution with equal-width bins. */
export class THistogram extends HullframeElement {
  static properties = { label: {}, values: { attribute: false }, bins: { type: Number } };
  label = 'Distribution';
  values: number[] = [];
  /** Number of intervals, from 1 to 64. */
  bins = 8;
  static styles = instrumentStyles;
  render() {
    const { min, max } = bounds(this.values);
    if (!Number.isFinite(min)) return empty(this.label);
    const n = max === min ? 1 : Math.floor(clamp(this.bins, 1, 64));
    const step = (max - min) / n;
    const counts = Array<number>(n).fill(0);
    for (const value of this.values)
      if (Number.isFinite(value))
        counts[step ? Math.min(n - 1, Math.floor((value - min) / step)) : 0]++;
    const peak = Math.max(...counts);
    return html`<figure>
      <figcaption>${this.label}<strong>Peak count ${peak}</strong></figcaption>
      <svg viewBox="0 0 480 160" aria-hidden="true">
        ${counts.map((v, i) => svg`<rect x=${(480 * i) / n} y=${160 - (160 * v) / peak} width=${480 / n - 1} height=${(160 * v) / peak} fill="currentColor"/>`)}
      </svg>
      <div class="row"><small>${min}</small><small>${max}</small></div>
      <details>
        <summary>Bin counts</summary>
        <table>
          <caption>
            ${this.label}
          </caption>
          <thead>
            <tr>
              <th>Interval</th>
              <th>Count</th>
            </tr>
          </thead>
          <tbody>
            ${counts.map(
              (v, i) =>
                html`<tr>
                  <th scope="row">
                    [${min + i * step},
                    ${i === n - 1 ? max : min + (i + 1) * step}${i === n - 1 ? ']' : ')'}
                  </th>
                  <td>${v}</td>
                </tr>`,
            )}
          </tbody>
        </table>
      </details>
    </figure>`;
  }
}
if (!customElements.get('t-histogram')) customElements.define('t-histogram', THistogram);
declare global {
  interface HTMLElementTagNameMap {
    't-histogram': THistogram;
  }
}
