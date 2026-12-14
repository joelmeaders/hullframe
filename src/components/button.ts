import { css, html, nothing } from 'lit';
import { baseStyles, HullframeElement } from '../internal/base';

/**
 * An action, submit, or reset button. Submit uses a temporary native submitter.
 * @slot - Button label.
 * @slot start - Non-interactive icon or content before the label.
 * @slot end - Non-interactive icon or content after the label.
 * @csspart button - button element.
 */
export class TButton extends HullframeElement {
  static formAssociated = true;
  static properties = {
    hold: { type: Boolean, reflect: true },
    prompt: { state: true },
    variant: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    size: { reflect: true },
    type: { reflect: true },
    name: { reflect: true },
    value: {},
    fieldsetDisabled: { state: true },
  };
  /** Require a one-second pointer hold or two separate keyboard activations. */
  hold = false;
  private prompt = 'Hold to confirm';
  private pointer?: { id: number; start: number };
  private timer?: ReturnType<typeof setTimeout>;
  private released = false;
  private listeners?: AbortController;
  variant = 'primary';
  disabled = false;
  loading = false;
  size = 'medium';
  /** Button action. Defaults to button to prevent accidental submission. */
  type: 'button' | 'submit' | 'reset' = 'button';
  /** Submitter field name and value, included only when this button submits. */
  name = '';
  value = '';
  private internals = this.attachInternals();
  private fieldsetDisabled = false;
  get form() {
    return this.internals.form;
  }
  private get isDisabled() {
    return this.disabled || this.loading || this.fieldsetDisabled;
  }
  constructor() {
    super();
    this.addEventListener('click', this.checkConfirmation, true);
    this.addEventListener('click', (event) => {
      if (this.isDisabled) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      // Run after listeners can cancel the composed click.
      setTimeout(() => {
        if (event.defaultPrevented || this.isDisabled || !this.form) return;
        if (this.type === 'reset') this.form.reset();
        if (this.type !== 'submit') return;
        const proxy = this.ownerDocument.createElement('button');
        proxy.type = 'submit';
        proxy.name = this.name;
        proxy.value = this.value;
        proxy.hidden = true;
        const form = this.form;
        form.append(proxy);
        try {
          form.requestSubmit(proxy);
        } finally {
          proxy.remove();
        }
      }, 0);
    });
  }
  private cancel = () => {
    this.listeners?.abort();
    clearTimeout(this.timer);
    this.pointer = undefined;
    this.released = false;
    this.prompt = 'Hold to confirm';
  };

  private watchCancellation() {
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    const document = this.ownerDocument;
    document.defaultView?.addEventListener('blur', this.cancel, { signal });
    document.addEventListener('visibilitychange', this.cancel, { signal });
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') this.cancel();
      },
      { signal },
    );
    document.addEventListener('pointerdown', this.cancel, { signal, capture: true });
  }

  private startHold(event: PointerEvent) {
    if (!this.hold || this.isDisabled || !event.isPrimary || event.button !== 0) return;
    this.cancel();
    this.watchCancellation();
    this.pointer = { id: event.pointerId, start: event.timeStamp };
    this.prompt = 'Keep holding';
    this.timer = setTimeout(() => {
      this.prompt = 'Release to confirm';
    }, 1000);
  }

  private trackHold(event: PointerEvent) {
    if (event.pointerId !== this.pointer?.id) return;
    // Touch can keep delivering events after the finger leaves the button.
    const rect = (event.currentTarget as HTMLButtonElement).getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX >= rect.right ||
      event.clientY < rect.top ||
      event.clientY >= rect.bottom
    ) {
      this.cancel();
    } else if (event.type === 'pointerup') {
      const elapsed = event.timeStamp - this.pointer.start;
      this.cancel();
      this.released = elapsed >= 1000;
    }
  }

  private checkConfirmation = (event: MouseEvent) => {
    if (!this.hold || this.isDisabled) return;
    const keyboard = event.detail === 0 && !(event as PointerEvent).pointerType;
    const confirmed = keyboard ? this.prompt === 'Press again' : this.released;
    this.cancel();
    if (confirmed) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (keyboard) {
      this.focus();
      this.watchCancellation();
      this.prompt = 'Press again';
    }
  };

  protected willUpdate() {
    if (!this.hold || this.isDisabled) this.cancel();
  }

  disconnectedCallback() {
    this.cancel();
    super.disconnectedCallback();
  }

  formDisabledCallback(disabled: boolean) {
    this.fieldsetDisabled = disabled;
    const button = this.renderRoot?.querySelector('button');
    if (button) button.disabled = disabled || this.loading;
    queueMicrotask(() => this.requestUpdate());
  }
  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
        max-width: 100%;
      }
      button {
        max-width: 100%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        min-height: var(--t-control-height, 42px);
        padding: 9px 17px;
        border: var(--t-line-width, 1px) solid var(--t-accent);
        box-shadow: var(--_t-edge-glow);
        border-radius: 0;
        color: var(--t-on-accent);
        background: var(--t-accent);
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        transition:
          filter var(--_t-motion-duration, var(--t-motion-fast, 120ms)),
          transform var(--_t-motion-duration, var(--t-motion-fast, 120ms));
      }
      button:hover:not(:disabled) {
        filter: brightness(1.12);
      }
      button:active:not(:disabled) {
        transform: var(--_t-active-transform, translateY(1px));
      }
      :host([variant='secondary']) button {
        background: transparent;
        color: var(--t-accent);
      }
      :host([variant='ghost']) button {
        background: transparent;
        border-color: transparent;
        color: var(--t-text);
      }
      :host([variant='danger']) button {
        background: var(--t-danger);
        border-color: var(--t-danger);
        color: var(--t-bg);
      }
      :host([size='small']) button {
        min-height: 32px;
        padding: 5px 10px;
        font-size: 11px;
      }
      :host([size='large']) button {
        min-height: 50px;
        padding: 12px 24px;
      }
      :host([hold]) button {
        touch-action: manipulation;
        user-select: none;
        -webkit-user-select: none;
        transform: none;
      }
      .prompt {
        display: grid;
        font-weight: 400;
        text-transform: none;
      }
      .prompt > * {
        grid-area: 1 / 1;
      }
      button:focus-visible .idle {
        visibility: hidden;
      }
      button:focus-visible .prompt:has(.idle)::after {
        content: 'Press twice';
        grid-area: 1 / 1;
      }
      .reserve {
        visibility: hidden;
      }
      .spinner {
        width: 12px;
        height: 12px;
        border: 2px solid currentColor;
        border-right-color: transparent;
        border-radius: 50%;
        animation: var(--_t-motion-name, spin) 0.8s linear infinite;
      }
      .label {
        min-width: 0;
        overflow-wrap: anywhere;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ];
  focus(options?: FocusOptions) {
    this.renderRoot.querySelector('button')?.focus(options);
  }
  render() {
    return html`<button
        part="button"
        aria-describedby=${this.hold ? 'instructions' : nothing}
        @pointerdown=${this.startHold}
        @pointermove=${this.trackHold}
        @pointerup=${this.trackHold}
        @pointerleave=${() => {
          if (this.pointer) this.cancel();
        }}
        @pointercancel=${this.cancel}
        @blur=${this.cancel}
        @keydown=${(event: KeyboardEvent) => {
          if (this.hold && event.repeat && event.key === 'Enter') event.preventDefault();
        }}
        type="button"
        ?disabled=${this.isDisabled}
        aria-busy=${this.loading ? 'true' : 'false'}
      >
        ${this.loading ? html`<span class="spinner" aria-hidden="true"></span>` : ''}<slot
          name="start"
        ></slot
        ><span class="label"
          ><slot></slot
          >${this.hold ? html`<span class="prompt" aria-hidden="true"><span class="reserve">Release to confirm</span><span class=${this.prompt === 'Hold to confirm' ? 'idle' : ''}>${this.prompt}</span></span>` : nothing}</span
        ><slot name="end"></slot></button
      >${this.hold ? html`<span id="instructions" hidden>Hold for one second and release, or activate twice with the keyboard. Escape cancels.</span><span class="visually-hidden" role="status">${this.prompt}</span>` : nothing}`;
  }
}
if (!customElements.get('t-button')) customElements.define('t-button', TButton);
declare global {
  interface HTMLElementTagNameMap {
    't-button': TButton;
  }
}
