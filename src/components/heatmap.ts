import { html, css } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, bounds, empty, clamp } from '../internal/instrument';
/** Activity grid in reading order. Use seven columns for a weekly calendar. */
export class THeatmap extends HullframeElement {
  static properties = { label: {}, cells: { attribute: false }, columns: { type: Number } };
  label = 'Activity';
  cells: { label: string; value: number }[] = [];
  columns = 7;
  static styles = [
    ...instrumentStyles,
    css`
      .cells {
        display: grid;
        gap: 3px;
      }
      .cell {
        position: relative;
        background: var(--t-surface);
        min-height: 12px;
        aspect-ratio: 1;
      }
      .cell span {
        position: absolute;
        inset: 0;
        background: var(--t-accent);
      }
      @media (forced-colors: active) {
        .cell span {
          forced-color-adjust: none;
          background: CanvasText;
        }
      }
    `,
  ];
  render() {
    if (!this.cells.length) return empty(this.label);
    const { min, max } = bounds(this.cells.map((c) => c.value));
    if (!Number.isFinite(min)) return empty(this.label);
    return html`<figure>
      <figcaption>${this.label}<small>${min} – ${max}</small></figcaption>
      <div
        class="cells"
        aria-hidden="true"
        style=${'grid-template-columns:repeat(' + Math.floor(clamp(this.columns, 1, 31)) + ',minmax(0,1fr))'}
      >
        ${this.cells.map((c) => {
          const level = min === max ? (max === 0 ? 0 : 1) : (c.value - min) / (max - min);
          return html`<div class="cell">
            <span
              style=${'opacity:' + (0.22 + level * 0.78) + ';inset:' + (1 - level) * 37 + '%'}
            ></span>
          </div>`;
        })}
      </div>
      <details>
        <summary>Cell values</summary>
        ${this.cells.map((c) => html`<div class="row"><span>${c.label}</span><b>${c.value}</b></div>`)}
      </details>
    </figure>`;
  }
}
if (!customElements.get('t-heatmap')) customElements.define('t-heatmap', THeatmap);
declare global {
  interface HTMLElementTagNameMap {
    't-heatmap': THeatmap;
  }
}
