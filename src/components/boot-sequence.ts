import { css, html } from 'lit';
import { HullframeElement } from '../internal/base';
import { terminalStyles } from '../internal/terminal-styles';
import { Playback } from '../internal/playback';
import type { PropertyValues } from 'lit';
/** Step through a startup transcript with a progress indicator.
 * @fires {CustomEvent<null>} t-complete - Playback reached the end or the user skipped it.
 */
export class TBootSequence extends HullframeElement {
  static properties = { messages: { attribute: false }, interval: { type: Number }, label: {} };
  label = 'Startup';
  messages: string[] = [];
  /** Milliseconds per message. Zero shows the final state. */
  interval = 600;
  private player = new Playback(this, () => this.emit('t-complete', null));
  static styles = [
    ...terminalStyles,
    css`
      progress {
        accent-color: var(--t-accent);
        width: 100%;
      }
      li {
        padding-block: 3px;
      }
    `,
  ];
  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has('messages') || changed.has('interval'))
      this.player.reset(this.messages.length, this.interval);
  }
  render() {
    const count = this.player.position;
    return html`<strong>${this.label}</strong>
      <progress aria-label=${this.label} value=${count} max=${this.messages.length || 1}></progress>
      <ol>
        ${this.messages.slice(0, count).map((message) => html`<li>${message}</li>`)}
      </ol>
      <p role="status">
        ${!this.messages.length ? 'No steps' : this.player.done ? 'Complete' : 'Starting'}
      </p>
      ${this.player.controls('Skip')}`;
  }
}
if (!customElements.get('t-boot-sequence')) customElements.define('t-boot-sequence', TBootSequence);
declare global {
  interface HTMLElementTagNameMap {
    't-boot-sequence': TBootSequence;
  }
}
