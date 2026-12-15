import { html, css, svg } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, empty } from '../internal/instrument';
/** Proportions in clockwise order starting at the top. */
export class TDonutChart extends HullframeElement {
  static properties = { label: {}, items: { attribute: false }, center: {} };
  label = 'Allocation';
  center = '';
  items: { label: string; value: number }[] = [];
  static styles = [
    ...instrumentStyles,
    css`
      .ring {
        display: grid;
        place-items: center;
        max-width: 14rem;
        margin: auto;
      }
      .ring > * {
        grid-area: 1/1;
      }
      .ring strong {
        max-width: 55%;
        text-align: center;
      }
    `,
  ];
  render() {
    if (this.items.some((item) => item.value < 0 || !Number.isFinite(item.value)))
      return empty(this.label);
    const total = this.items.reduce((a, b) => a + b.value, 0);
    if (!total) return empty(this.label);
    let offset = 0;
    const colors = ['var(--t-accent)', 'var(--t-text)', 'var(--t-success)', 'var(--t-warning)'];
    return html`<figure>
      <figcaption>${this.label}<small>Total ${total}</small></figcaption>
      <div class="ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          ${this.items.map((item, i) => {
            const percent = (item.value * 100) / total;
            const start = offset;
            offset += percent;
            return svg`<circle cx="60" cy="60" r="48" stroke=${colors[i % 4]} fill="none" stroke-width="18" pathLength="100" stroke-dasharray=${Math.max(percent * 0.9, percent - 0.65) + ' 100'} transform=${'rotate(' + (start * 3.6 - 90) + ' 60 60)'}/>`;
          })}</svg
        ><strong>${this.center || total}</strong>
      </div>
      ${this.items.map((item) => html`<div class="row"><span>${item.label}</span><b>${item.value} · ${Number(((100 * item.value) / total).toFixed(1))}%</b></div>`)}
    </figure>`;
  }
}
if (!customElements.get('t-donut-chart')) customElements.define('t-donut-chart', TDonutChart);
declare global {
  interface HTMLElementTagNameMap {
    't-donut-chart': TDonutChart;
  }
}
