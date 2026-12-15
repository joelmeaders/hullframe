import { css, html } from 'lit';
import { baseStyles, HullframeElement } from '../internal/base';
/**
 * Responsive application frame. Navigation stacks above the workspace in narrow containers.
 * @slot header - Application title and global actions.
 * @slot navigation - Sidebar or navigation links.
 * @slot - Workspace content.
 * @slot footer - Status bar or secondary controls.
 * @csspart workspace - Main content region.
 */
export class TAppShell extends HullframeElement {
  static properties = { label: {} };
  label = 'Workspace';
  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        min-width: 0;
        container-type: inline-size;
        overflow-wrap: anywhere;
        background: var(--t-bg);
        border: 1px solid var(--t-border);
      }
      ::slotted([slot='header']) {
        display: block;
        margin: 0;
        padding: 12px 14px;
        color: var(--t-accent);
        background: var(--t-surface);
        border-block-end: 1px solid var(--t-border);
      }
      .layout {
        display: grid;
        grid-template-columns: fit-content(36%) minmax(0, 1fr);
      }
      slot[name='navigation'] {
        display: block;
        min-width: 0;
      }
      section {
        min-width: 0;
      }
      @container (max-width:40rem) {
        .layout {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ];
  render() {
    return html`<slot name="header"></slot>
      <div class="layout">
        <slot name="navigation"></slot>
        <section part="workspace" aria-label=${this.label}><slot></slot></section>
      </div>
      <slot name="footer"></slot>`;
  }
}
if (!customElements.get('t-app-shell')) customElements.define('t-app-shell', TAppShell);
declare global {
  interface HTMLElementTagNameMap {
    't-app-shell': TAppShell;
  }
}
