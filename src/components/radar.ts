import { recoverFocus } from '../internal/floating';
import { html, svg, css, type PropertyValues } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, clamp } from '../internal/instrument';
import { repeat } from 'lit/directives/repeat.js';
/** Select a point on a circular range plot.
 * @fires {CustomEvent<{value:string}>} t-select - Identifier of the selected point.
 */
export class TRadar extends HullframeElement {
  static properties = { label: {}, points: { attribute: false }, value: {} };
  label = 'Range';
  /** Clockwise degrees from north and distance as a percentage of the radius. */
  points: { id: string; label: string; angle: number; distance: number }[] = [];
  value = '';
  static styles = [
    ...instrumentStyles,
    css`
      .scope {
        position: relative;
        width: min(100%, 19rem);
        margin: auto;
        aspect-ratio: 1;
      }
      .scope button {
        position: absolute;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        min-width: 26px;
        min-height: 26px;
        padding: 1px;
        font-size: 0.9em;
      }
      button[aria-pressed='true'] {
        background: var(--t-accent);
        color: var(--t-on-accent);
        border: 2px solid currentColor;
      }
      @media (forced-colors: active) {
        button[aria-pressed='true'] {
          border: 3px double Highlight;
        }
      }
      button:focus {
        z-index: 1;
      }
    `,
  ];
  protected update(changed: PropertyValues<this>) {
    const focused = this.shadowRoot?.activeElement as HTMLElement | null;
    const id = focused?.dataset.point;
    super.update(changed);
    if (id && changed.has('points')) {
      const buttons = this.shadowRoot!.querySelectorAll('button');
      recoverFocus(
        focused!,
        buttons[this.points.findIndex((p) => p.id === id)] ??
          this.shadowRoot!.querySelector('select'),
      );
    }
  }
  private choose(value: string) {
    if (!value || this.value === value) return;
    this.value = value;
    this.emit('t-select', { value });
  }
  render() {
    const current = this.points.find((p) => p.id === this.value);
    return html`<figure>
      <figcaption>${this.label}<small>${this.points.length} points</small></figcaption>
      <div class="scope">
        <svg viewBox="-120 -120 240 240" aria-hidden="true">
          ${[25, 50, 75, 100].map((r) => svg`<circle r=${r} fill="none" stroke="var(--t-control-border)" stroke-dasharray=${r === 100 ? 'none' : '4 3'}/>`)}
          <path
            stroke="var(--t-control-border)"
            d="M-100 0H100M0 -100V100M-70 -70L70 70M-70 70L70 -70"
          />
          <text y="-105" text-anchor="middle" fill="currentColor">N</text>
        </svg>
        ${repeat(
          this.points,
          (p) => p.id,
          (p, i) => {
            const a = (p.angle * Math.PI) / 180,
              r = clamp(p.distance, 0, 100) / 2.4;
            return html`<button
              type="button"
              style=${'left:' + (50 + r * Math.sin(a)) + '%;top:' + (50 - r * Math.cos(a)) + '%'}
              data-point=${p.id}
              aria-label=${i + 1 + ' ' + p.label}
              aria-pressed=${p === current}
              @click=${() => this.choose(p.id)}
            >
              ${i + 1}
            </button>`;
          },
        )}
      </div>
      <select
        aria-label=${this.label + ' point'}
        @change=${(e: Event) => this.choose((e.target as HTMLSelectElement).value)}
      >
        <option value="" disabled .selected=${!current}>Select point</option>
        ${this.points.map((p, i) => html`<option value=${p.id} .selected=${p === current}>${i + 1} · ${p.label}</option>`)}
      </select>
      <div role="status">
        ${current ? current.label + ' · ' + current.angle + '° · ' + current.distance + '%' : this.points.length ? '' : 'No points'}
      </div>
    </figure>`;
  }
}
if (!customElements.get('t-radar')) customElements.define('t-radar', TRadar);
declare global {
  interface HTMLElementTagNameMap {
    't-radar': TRadar;
  }
}
