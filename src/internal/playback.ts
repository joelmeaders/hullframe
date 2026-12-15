import { html, type ReactiveController } from 'lit';
import type { HullframeElement } from './base';

/** Shared controls for timed text. Only one wake-up is active per player. */
export class Playback implements ReactiveController {
  position = 0;
  private length = 0;
  private delay = 0;
  private paused = false;
  private timer?: number;
  private notify = false;
  constructor(
    private host: HullframeElement,
    private complete: () => void,
  ) {
    host.addController(this);
  }
  hostDisconnected() {
    window.clearTimeout(this.timer);
  }
  hostConnected() {
    this.host.requestUpdate();
  }
  private reduced() {
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      getComputedStyle(this.host).getPropertyValue('--_t-motion-name').trim() === 'none'
    );
  }
  reset(length: number, delay: number) {
    this.length = length;
    this.delay = delay;
    this.paused = false;
    this.position = 0;
    this.notify = length > 0 && (!(delay > 0) || this.reduced());
    if (this.notify) this.position = length;
  }
  get done() {
    return this.position === this.length;
  }
  hostUpdated() {
    window.clearTimeout(this.timer);
    if (!this.host.isConnected) return;
    if (this.notify) {
      this.notify = false;
      this.complete();
    }
    if (this.paused || this.done) return;
    this.timer = window.setTimeout(
      () => {
        if (this.reduced() || this.position + 1 >= this.length) this.finish();
        else {
          this.position++;
          this.host.requestUpdate();
        }
      },
      Math.max(16, this.delay),
    );
  }
  private finish() {
    this.position = this.length;
    this.notify = true;
    const focused = this.host.shadowRoot?.activeElement;
    if (focused?.matches('button:last-child'))
      focused.parentElement?.querySelector('button')?.focus();
    this.host.requestUpdate();
  }
  controls(skip: string) {
    if (!this.length) return '';
    return html`<div class="row">
      <button
        type="button"
        @click=${() => {
          if (this.done) {
            this.reset(this.length, this.delay);
          } else this.paused = !this.paused;
          this.host.requestUpdate();
        }}
      >
        ${this.done ? 'Replay' : this.paused ? 'Resume' : 'Pause'}
      </button>
      <button type="button" ?disabled=${this.done} @click=${() => this.finish()}>${skip}</button>
    </div>`;
  }
}
