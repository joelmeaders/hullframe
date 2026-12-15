import { css, html } from 'lit';
import { baseStyles, HullframeElement } from '../internal/base';
/**
 * Group related actions while keeping their native Tab order.
 * @slot - Named buttons in reading order.
 * @csspart group - Wrapping button row or column.
 */
export class TButtonGroup extends HullframeElement {
  static properties = { label: {}, vertical: { type: Boolean, reflect: true } };
  label = 'Actions';
  vertical = false;
  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
        max-width: 100%;
        vertical-align: middle;
      }
      div {
        display: flex;
        flex-wrap: wrap;
        gap: 2px;
        background: var(--t-surface);
        padding: 3px;
        border: 1px solid var(--t-border);
      }
      :host([vertical]) div {
        flex-direction: column;
      }
      :host([vertical]) ::slotted(t-button) {
        display: grid;
      }
      ::slotted(*) {
        max-width: 100%;
        min-width: 0;
      }
      ::slotted(:focus-within) {
        position: relative;
        z-index: 1;
      }
    `,
  ];
  render() {
    return html`<div role="group" aria-label=${this.label} part="group"><slot></slot></div>`;
  }
}
if (!customElements.get('t-button-group')) customElements.define('t-button-group', TButtonGroup);
declare global {
  interface HTMLElementTagNameMap {
    't-button-group': TButtonGroup;
  }
}
