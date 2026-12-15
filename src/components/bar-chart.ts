import { html, svg } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, empty } from '../internal/instrument';
import type { Series } from '../internal/series';
/** Grouped or stacked categories with visible numeric keys. */
export class TBarChart extends HullframeElement {
  static properties = {
    label: {},
    labels: { attribute: false },
    series: { attribute: false },
    horizontal: { type: Boolean },
    stacked: { type: Boolean },
  };
  label = 'Comparison';
  labels: string[] = [];
  /** Use one nonnegative value per category. */
  series: Series[] = [];
  horizontal = false;
  stacked = false;
  static styles = instrumentStyles;
  render() {
    const count = this.series[0]?.values.length ?? 0;
    if (
      !count ||
      this.series.some(
        (s) => s.values.length !== count || s.values.some((v) => !Number.isFinite(v) || v < 0),
      )
    )
      return empty(this.label);
    const groups = Array.from({ length: count }, (_, i) => this.series.map((s) => s.values[i]));
    const totals = groups.map((g) =>
      this.stacked ? g.reduce((a, b) => a + b, 0) : Math.max(...g),
    );
    const max = totals.reduce((a, b) => Math.max(a, b), 1);
    const step = (this.horizontal ? 180 : 480) / count;
    const width = (step * 0.8) / (this.stacked ? 1 : this.series.length);
    const colors = ['var(--t-accent)', 'var(--t-text)', 'var(--t-success)', 'var(--t-warning)'];
    return html`<figure>
      <figcaption>
        ${this.label}<small>${this.stacked ? 'Stacked' : 'Grouped'} · 0 – ${max}</small>
      </figcaption>
      <svg viewBox="0 0 480 180" aria-hidden="true">
        ${groups.map((g, i) => {
          let offset = 0;
          return g.map((v, j) => {
            const start = (i + 0.1) * step + (this.stacked ? 0 : j * width);
            const length = (v / max) * (this.horizontal ? 480 : 180);
            const pos = offset;
            if (this.stacked) offset += length;
            return svg`<rect x=${this.horizontal ? pos : start} y=${this.horizontal ? start : 180 - length - pos} width=${this.horizontal ? length : width} height=${this.horizontal ? width : length} fill=${colors[j % 4]} stroke="var(--t-bg)" stroke-width="1.5"/>`;
          });
        })}
      </svg>
      ${groups.map((group, i) => html`<div class="row"><b>${this.labels[i] ?? i + 1}</b><span>${group.map((v, j) => this.series[j].label + ' ' + v).join(' / ')}</span></div>`)}
    </figure>`;
  }
}
if (!customElements.get('t-bar-chart')) customElements.define('t-bar-chart', TBarChart);
declare global {
  interface HTMLElementTagNameMap {
    't-bar-chart': TBarChart;
  }
}
