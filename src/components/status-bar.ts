import { css, html } from 'lit';
import { baseStyles, HullframeElement } from '../internal/base';
/**
 * Persistent status strip. Only message updates are announced.
 * @slot - Connection details or progress.
 * @slot end - Secondary metrics and shortcuts.
 * @csspart message - Polite status message.
 */
export class TStatusBar extends HullframeElement {
  static properties = { message: {} };
  message = '';
  static styles = [
    baseStyles,
    css`
      :host {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px 16px;
        padding: 8px 14px;
        background: var(--t-surface);
        border-block-start: 1px solid var(--t-border);
        overflow-wrap: anywhere;
        font-size: 12px;
      }
      [role='status'] {
        color: var(--t-accent);
        min-width: 0;
      }
      ::slotted(*) {
        max-width: 100%;
      }
      slot[name='end'] {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-inline-start: auto;
        min-width: 0;
        color: var(--t-muted);
      }
    `,
  ];
  render() {
    return html`<span role="status" part="message">${this.message}</span><slot></slot
      ><slot name="end"></slot>`;
  }
}
if (!customElements.get('t-status-bar')) customElements.define('t-status-bar', TStatusBar);
declare global {
  interface HTMLElementTagNameMap {
    't-status-bar': TStatusBar;
  }
}
