import { html, css } from 'lit';
import { TRange } from '../components/range';

/** The visible native slider supplies keyboard input and form constraints. */
export abstract class Rotary extends TRange {
  static styles = [
    ...TRange.styles,
    css`
      :host {
        display: grid;
        justify-items: stretch;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .face {
        display: block;
        width: min(100%, 9rem);
        justify-self: center;
        aspect-ratio: 1;
        touch-action: none;
        user-select: none;
        cursor: crosshair;
        color: var(--t-accent);
      }
      :host([disabled]) .face {
        cursor: default;
      }
      input {
        accent-color: var(--t-accent);
        padding: 0;
        min-width: 0;
      }
      .label {
        flex-wrap: wrap;
        gap: 4px;
      }
    `,
  ];
  private drag?: { id: number; before: string };
  disconnectedCallback() {
    this.drag = undefined;
    super.disconnectedCallback();
  }
  private start(e: PointerEvent) {
    if (this.isDisabled || e.button !== 0 || this.drag) return;
    this.drag = { id: e.pointerId, before: this.value };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    this.focus({ preventScroll: true });
    this.turn(e);
  }
  private turn(e: PointerEvent) {
    if (this.drag?.id !== e.pointerId || this.isDisabled) return;
    const r = (e.currentTarget as Element).getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2;
    if (Math.hypot(dx, dy) < r.width * 0.08) return;
    const fraction = Math.max(0, Math.min(1, (Math.atan2(dx, -dy) * 180) / Math.PI / 270 + 0.5));
    const control = this.control!;
    control.value = String(this.min + fraction * (this.max - this.min));
    if (control.value !== this.value) control.dispatchEvent(new Event('input'));
  }
  private end(e: PointerEvent) {
    if (this.drag?.id !== e.pointerId) return;
    const { before } = this.drag;
    this.drag = undefined;
    if (this.isDisabled || before === this.value) return;
    if (e.type === 'pointerup') this.control?.dispatchEvent(new Event('change'));
    else if (this.control) {
      this.control.value = before;
      this.control.dispatchEvent(new Event('input'));
    }
  }
  render() {
    const ratio =
      this.max > this.min
        ? Math.min(1, Math.max(0, (Number(this.value) - this.min) / (this.max - this.min)))
        : 0;
    return html`<svg
        class="face"
        part="face"
        viewBox="0 0 120 120"
        aria-hidden="true"
        @pointerdown=${this.start}
        @pointermove=${this.turn}
        @pointerup=${this.end}
        @lostpointercapture=${this.end}
        @pointercancel=${this.end}
      >
        <g fill="none" stroke-width="6" transform="rotate(135 60 60)">
          <circle
            cx="60"
            cy="60"
            r="50"
            stroke="var(--t-control-border)"
            pathLength="100"
            stroke-dasharray="75 100"
          />
          <circle
            cx="60"
            cy="60"
            r="50"
            stroke="currentColor"
            pathLength="100"
            stroke-dasharray=${`${75 * ratio} 100`}
          />
        </g>
        <circle cx="60" cy="60" r="39" fill="var(--t-raised)" stroke="var(--t-control-border)" />
        <path
          d="M60 55V23"
          stroke="currentColor"
          stroke-width="5"
          transform=${`rotate(${270 * ratio - 135} 60 60)`}
        />
        <circle cx="60" cy="60" r="6" fill="currentColor" /></svg
      >${super.render()}`;
  }
}
