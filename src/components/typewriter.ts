import { css, html } from 'lit';
import { HullframeElement } from '../internal/base';
import { terminalStyles } from '../internal/terminal-styles';
import { Playback } from '../internal/playback';
import type { PropertyValues } from 'lit';
/** Reveal text in grapheme clusters without splitting emoji.
 * @fires {CustomEvent<null>} t-complete - Playback reached the end or the user finished it.
 */
export class TTypewriter extends HullframeElement {
  static properties = { text: {}, speed: { type: Number } };
  text = '';
  /** Milliseconds per character. Zero shows all text. */
  speed = 45;
  private player = new Playback(this, () => this.emit('t-complete', null));
  private ends: number[] = [];
  static styles = [
    ...terminalStyles,
    css`
      pre {
        min-height: 1.5em;
        margin-bottom: 8px;
      }
    `,
  ];
  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has('text'))
      this.ends = Array.from(
        new Intl.Segmenter().segment(this.text),
        (item) => item.index + item.segment.length,
      );
    if (changed.has('text') || changed.has('speed'))
      this.player.reset(this.ends.length, this.speed);
  }
  render() {
    return html`<span class="visually-hidden">${this.text}</span>
      <pre aria-hidden="true">${this.text.slice(0, this.ends[this.player.position - 1] ?? 0)}</pre>
      ${this.player.controls('Finish')}`;
  }
}
if (!customElements.get('t-typewriter')) customElements.define('t-typewriter', TTypewriter);
declare global {
  interface HTMLElementTagNameMap {
    't-typewriter': TTypewriter;
  }
}
