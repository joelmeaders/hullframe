import { html, css, nothing } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { recoverFocus } from '../internal/floating';
/** Slide across the track or confirm with two button activations.
 * @csspart track - Slide surface.
 * @fires {CustomEvent<null>} t-confirm - User completed confirmation.
 */
export class TSlideConfirm extends HullframeElement {
  static styles = [
    ...productivityStyles,
    css`
      .track {
        position: relative;
        touch-action: none;
        user-select: none;
        height: 3rem;
        border: 1px solid var(--t-control-border);
        background: var(--t-bg);
        cursor: grab;
      }
      .handle {
        position: absolute;
        inset-block: 3px;
        width: 36px;
        background: var(--t-accent);
        color: var(--t-bg);
        display: grid;
        place-items: center;
        border: 1px solid currentColor;
      }
    `,
  ];
  static properties = {
    label: {},
    disabled: { type: Boolean },
    armed: { state: true },
    position: { state: true },
  };
  label = 'Confirm action';
  disabled = false;
  private armed = false;
  private position = 0;
  private pointer?: number;
  private reset() {
    this.pointer = undefined;
    this.armed = false;
    this.position = 0;
  }
  protected willUpdate() {
    if (this.disabled) this.reset();
  }
  disconnectedCallback() {
    this.reset();
    super.disconnectedCallback();
  }
  private finish() {
    this.reset();
    if (!this.disabled) this.emit('t-confirm', null);
  }
  private offset(e: PointerEvent) {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - rect.left - 18) / Math.max(1, rect.width - 36)));
  }
  private release(e: PointerEvent) {
    if (this.pointer !== e.pointerId) return;
    if (e.type === 'pointerup' && this.position === 1 && this.offset(e) === 1) this.finish();
    else this.reset();
  }
  private async cancel(e: Event) {
    const from = e.target as HTMLElement;
    this.reset();
    await this.updateComplete;
    recoverFocus(from, this.renderRoot.querySelector('button'));
  }
  render() {
    return html`<fieldset
      class="stack"
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape' && this.armed) {
          e.stopPropagation();
          this.cancel(e);
        }
      }}
      @focusout=${(e: FocusEvent) => {
        if (!this.shadowRoot?.contains(e.relatedTarget as Node | null)) this.armed = false;
      }}
    >
      <legend>${this.label}</legend>
      <span>Slide from left to right or press the button twice.</span>
      <div
        aria-hidden="true"
        class="track"
        part="track"
        @pointerdown=${(e: PointerEvent) => {
          if (
            this.disabled ||
            e.button !== 0 ||
            this.pointer !== undefined ||
            !(e.target as HTMLElement).classList.contains('handle')
          )
            return;
          e.preventDefault();
          this.pointer = e.pointerId;
          this.armed = false;
          (e.currentTarget as Element).setPointerCapture(e.pointerId);
        }}
        @pointermove=${(e: PointerEvent) => {
          if (e.pointerId === this.pointer) this.position = this.offset(e);
        }}
        @pointerup=${this.release}
        @pointercancel=${this.release}
        @lostpointercapture=${this.release}
      >
        <span class="handle" style="left:calc(${this.position} * (100% - 36px))">»</span>
      </div>
      <div class="row">
        <button
          ?disabled=${this.disabled}
          @keydown=${(e: KeyboardEvent) => {
            if (e.repeat) e.preventDefault();
          }}
          @click=${() => {
            if (this.armed) this.finish();
            else this.armed = true;
          }}
        >
          ${this.armed ? 'Confirm · ' : ''}${this.label}
        </button>
        ${this.armed ? html`<button @click=${this.cancel}>Cancel</button>` : nothing}
      </div>
      <span role="status">${this.armed ? 'Press again to confirm or Escape to cancel.' : ''}</span>
    </fieldset>`;
  }
}
if (!customElements.get('t-slide-confirm')) customElements.define('t-slide-confirm', TSlideConfirm);
declare global {
  interface HTMLElementTagNameMap {
    't-slide-confirm': TSlideConfirm;
  }
}
