import { html, css } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, empty, clamp } from '../internal/instrument';
import './meter';
/** Independent CPU, memory, storage and network measurements. */
export class TResourceMonitor extends HullframeElement {
  static properties = { label: {}, resources: { attribute: false } };
  label = 'Resources';
  /** Each row uses its own units and upper bound. */
  resources: { label: string; value: number; max: number; unit: string }[] = [];
  static styles = [
    ...instrumentStyles,
    css`
      t-meter {
        display: block;
        margin-block: 12px;
      }
    `,
  ];
  render() {
    if (!this.resources.length) return empty(this.label);
    return html`<figure>
      <figcaption>${this.label}</figcaption>
      ${this.resources.map((r) => html`<t-meter .label=${r.label} .value=${r.value} .max=${r.max} .valueText=${clamp(r.value, 0, r.max) + ' / ' + r.max + ' ' + r.unit} variant="segmented-thin"></t-meter>`)}
    </figure>`;
  }
}
if (!customElements.get('t-resource-monitor'))
  customElements.define('t-resource-monitor', TResourceMonitor);
declare global {
  interface HTMLElementTagNameMap {
    't-resource-monitor': TResourceMonitor;
  }
}
