import { html, css } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles } from '../internal/instrument';
/** Labeled state light. Text always accompanies the visual signal. */
export class TIndicator extends HullframeElement {
  static properties = { label: {}, state: { reflect: true }, message: {} };
  label = 'Link';
  /** neutral, success, warning or danger. */
  state = 'neutral';
  message = '';
  static styles = [
    ...instrumentStyles,
    css`
      :host {
        display: inline-block;
      }
      span {
        display: inline-flex;
        align-items: center;
        gap: 0.5em;
        flex-wrap: wrap;
      }
      i {
        display: inline-block;
        width: 0.85em;
        height: 0.85em;
        flex: none;
        border-radius: 50%;
        border: 2px solid currentColor;
      }
      :host([state='success']) i {
        background: var(--t-success);
        color: var(--t-success);
      }
      :host([state='warning']) i {
        border-radius: 0;
        transform: rotate(45deg);
        background: var(--t-warning);
        color: var(--t-warning);
      }
      :host([state='danger']) i {
        border-radius: 0;
        background: var(--t-danger);
        color: var(--t-danger);
      }
    `,
  ];
  render() {
    return html`<span role="status"
      ><i aria-hidden="true"></i>${this.label} <b>${this.message || this.state}</b></span
    >`;
  }
}
if (!customElements.get('t-indicator')) customElements.define('t-indicator', TIndicator);
declare global {
  interface HTMLElementTagNameMap {
    't-indicator': TIndicator;
  }
}
