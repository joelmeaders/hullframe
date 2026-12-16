import { css, html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { HullframeElement } from './base';
import { productivityStyles } from './productivity';

const limit = (n: number) =>
  Number.isFinite(n) ? Math.max(-100, Math.min(100, Math.round(n))) : 0;
export abstract class AxisControl extends HullframeElement {
  static properties = {
    x: { type: Number },
    y: { type: Number },
    label: {},
    disabled: { type: Boolean, reflect: true },
  };
  label = 'Position';
  x = 0;
  y = 0;
  disabled = false;
  protected get spring() {
    return false;
  }
  private drag?: { id: number; x: number; y: number };
  static styles = [
    ...productivityStyles,
    css`
      .pad {
        position: relative;
        touch-action: none;
        user-select: none;
        cursor: crosshair;
        aspect-ratio: 1;
        justify-self: center;
        width: min(100%, 14rem);
        border: 1px solid var(--t-control-border);
        background-color: var(--t-bg);
        background-size: 10% 10%;
        background-image:
          linear-gradient(var(--t-border) 1px, transparent 1px),
          linear-gradient(90deg, var(--t-border) 1px, transparent 1px);
      }
      .pad::before,
      .pad::after {
        position: absolute;
        content: '';
        inset: 50% 0 auto;
        border-top: 1px solid var(--t-control-border);
      }
      .pad::after {
        inset: 0 auto 0 50%;
        border-left: 1px solid var(--t-control-border);
      }
      .track {
        position: absolute;
        inset: 12px;
      }
      .point {
        position: absolute;
        transform: translate(-50%, -50%);
        width: 20px;
        height: 20px;
        border: 3px solid var(--t-accent);
        background: var(--t-bg);
        z-index: 1;
      }
      input {
        width: 100%;
        accent-color: var(--t-accent);
        padding: 0;
        direction: ltr;
      }
      :host([disabled]) .pad {
        cursor: default;
      }
      @media (forced-colors: active) {
        .point {
          border-color: Highlight;
        }
      }
    `,
  ];
  disconnectedCallback() {
    this.drag = undefined;
    super.disconnectedCallback();
  }
  protected willUpdate() {
    this.x = limit(this.x);
    this.y = limit(this.y);
    if (this.disabled) this.drag = undefined;
  }
  private setPoint(x: number, y: number) {
    if (this.disabled) return;
    const nextX = limit(x),
      nextY = limit(y);
    if (nextX === this.x && nextY === this.y) return;
    this.x = nextX;
    this.y = nextY;
    this.emit('t-input', { x: this.x, y: this.y });
  }
  private commit() {
    if (this.disabled) return;
    if (this.spring) this.setPoint(0, 0);
    this.emit('t-change', { x: this.x, y: this.y });
  }
  private begin(e: PointerEvent) {
    if (this.drag || this.disabled || e.button !== 0) return;
    const pad = e.currentTarget as HTMLElement;
    pad.setPointerCapture(e.pointerId);
    this.drag = { id: e.pointerId, x: this.x, y: this.y };
    this.move(e);
  }
  private move(e: PointerEvent) {
    if (e.pointerId !== this.drag?.id) return;
    const rect = (e.currentTarget as HTMLElement).firstElementChild!.getBoundingClientRect();
    this.setPoint(
      (200 * (e.clientX - rect.left)) / rect.width - 100,
      100 - (200 * (e.clientY - rect.top)) / rect.height,
    );
  }
  private end(e: PointerEvent) {
    if (e.pointerId !== this.drag?.id) return;
    const { x, y } = this.drag;
    this.drag = undefined;
    if (e.type === 'pointerup') this.commit();
    else this.setPoint(x, y);
  }
  render() {
    return html`<fieldset class="stack" ?disabled=${this.disabled}>
      <legend>${this.label}</legend>
      <div
        class="pad"
        part="pad"
        aria-hidden="true"
        @pointerdown=${this.begin}
        @pointermove=${this.move}
        @pointerup=${this.end}
        @pointercancel=${this.end}
        @lostpointercapture=${this.end}
      >
        <div class="track">
          <span
            class="point"
            part="handle"
            style="left:${(this.x + 100) / 2}%;top:${(100 - this.y) / 2}%"
          ></span>
        </div>
      </div>
      ${(['x', 'y'] as const).map(
        (axis) =>
          html`<label
            >${axis.toUpperCase()} · ${this[axis]}
            <input
              type="range"
              min="-100"
              max="100"
              .value=${live(String(this[axis]))}
              @input=${(e: Event) => {
                const n = (e.target as HTMLInputElement).valueAsNumber;
                this.setPoint(axis === 'x' ? n : this.x, axis === 'y' ? n : this.y);
              }}
              @change=${this.commit}
          /></label>`,
      )}
      ${this.spring ? html`<small>Returns to center on release.</small>` : nothing}
      <button
        @click=${() => {
          this.setPoint(0, 0);
          this.commit();
        }}
      >
        Center ${this.label}
      </button>
    </fieldset>`;
  }
}
