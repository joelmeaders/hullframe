import { css, html } from 'lit';
import { HullframeElement } from '../internal/base';
import { terminalStyles } from '../internal/terminal-styles';
/** Scale monospaced artwork within its container. */
export class TAsciiArt extends HullframeElement {
  static properties = { art: {}, description: {} };
  art = '';
  description = '';
  static styles = [
    ...terminalStyles,
    css`
      :host {
        container-type: inline-size;
      }
      pre {
        white-space: pre;
        line-height: 1.12;
        color: var(--t-accent);
        overflow: auto;
        font-size: clamp(10px, calc(160cqi / var(--columns)), 1em);
      }
    `,
  ];
  render() {
    const columns = this.art.split('\n').reduce((max, line) => Math.max(max, line.length), 1);
    return html`<pre
      role="img"
      aria-label=${this.description || this.art || 'Empty artwork'}
      style=${'--columns:' + columns}
      tabindex="0"
    >
${this.art}</pre>`;
  }
}
if (!customElements.get('t-ascii-art')) customElements.define('t-ascii-art', TAsciiArt);
declare global {
  interface HTMLElementTagNameMap {
    't-ascii-art': TAsciiArt;
  }
}
