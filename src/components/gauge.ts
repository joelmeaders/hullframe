import { html, svg, css, nothing } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, empty, clamp } from '../internal/instrument';
/** Bounded measurement with a full or half dial. */
export class TGauge extends HullframeElement {
  static properties = {
    label: {},
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    unit: {},
    variant: {},
  };
  label = 'Load';
  value = 0;
  min = 0;
  max = 100;
  unit = '%';
  /** circle, semicircle, segmented or needle. */
  variant = 'semicircle';
  static styles = [
    ...instrumentStyles,
    css`
      svg {
        max-height: 12rem;
      }
      .row {
        margin-top: 8px;
      }
      strong {
        font-size: 1.4em;
      }
    `,
  ];
  render() {
    if (
      !Number.isFinite(this.max - this.min) ||
      !(this.max > this.min) ||
      !Number.isFinite(this.value)
    )
      return empty(this.label);
    const value = clamp(this.value, this.min, this.max);
    const amount = (value - this.min) / (this.max - this.min);
    const full = this.variant === 'circle';
    const dial = full
      ? 'M100 16a84 84 0 1 1 0 168a84 84 0 1 1 0 -168'
      : 'M16 100A84 84 0 0 1 184 100';
    const needle = this.variant === 'needle';
    return html`<figure>
      <figcaption>${this.label}</figcaption>
      <svg viewBox=${full ? '0 0 200 200' : '0 0 200 110'} aria-hidden="true">
        ${this.variant === 'segmented' ? nothing : svg`<path d=${dial} fill="none" stroke="var(--t-border)" stroke-width="14" />`}
        ${this.variant === 'segmented' ? Array.from({ length: 20 }, (_, i) => svg`<path d="M8 100H24" stroke=${i < Math.round(amount * 20) ? 'currentColor' : 'var(--t-border)'} stroke-width="9" transform=${'rotate(' + (i * 9 + 4.5) + ' 100 100)'}/>`) : svg`<path d=${dial} fill="none" stroke="currentColor" stroke-width="14" pathLength="100" stroke-dasharray=${amount * 100 + ' 100'}/>`}
        ${needle ? svg`<path d="M100 96L24 100L100 104Z" fill="currentColor" transform=${'rotate(' + 180 * amount + ' 100 100)'}/><circle cx="100" cy="100" r="6" fill="currentColor"/>` : nothing}
      </svg>
      <div class="row">
        <small>${this.min}</small
        ><strong
          role="meter"
          aria-label=${this.label}
          aria-valuemin=${this.min}
          aria-valuemax=${this.max}
          aria-valuenow=${value}
          aria-valuetext=${value + this.unit}
          >${value}${this.unit}</strong
        ><small>${this.max}</small>
      </div>
    </figure>`;
  }
}
if (!customElements.get('t-gauge')) customElements.define('t-gauge', TGauge);
declare global {
  interface HTMLElementTagNameMap {
    't-gauge': TGauge;
  }
}
