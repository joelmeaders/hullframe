import { css, html } from 'lit';
import { baseStyles, HullframeElement } from '../internal/base';
import './button';
import './menu';
import type { MenuOption } from './menu';
export type SplitAction = MenuOption;
/**
 * Primary command with an independent menu of alternatives.
 * @fires {CustomEvent<null>} t-action - Primary button activation.
 * @fires {CustomEvent<{ value: string; option: SplitAction }>} t-select - Alternative command.
 * @csspart primary - Primary native button.
 * @csspart trigger - Alternative actions button.
 */
export class TSplitButton extends HullframeElement {
  static properties = {
    label: {},
    menuLabel: { attribute: 'menu-label' },
    options: { attribute: false },
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
  };
  label = 'Save';
  menuLabel = 'More actions';
  options: MenuOption[] = [];
  disabled = false;
  loading = false;
  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-flex;
        max-width: 100%;
        align-items: stretch;
        gap: 2px;
        vertical-align: middle;
      }
      t-button {
        display: grid;
        flex: 1;
        min-width: 0;
      }
      t-menu {
        flex: none;
      }
      t-button::part(button),
      t-menu::part(trigger) {
        height: 100%;
      }
    `,
  ];
  render() {
    return html`<t-button
        exportparts="button:primary"
        .disabled=${this.disabled}
        .loading=${this.loading}
        @click=${() => this.emit('t-action', null)}
        >${this.label}</t-button
      ><t-menu
        exportparts="trigger"
        compact
        .label=${this.menuLabel}
        .options=${this.options}
        .disabled=${this.disabled || this.loading}
      ></t-menu>`;
  }
}
if (!customElements.get('t-split-button')) customElements.define('t-split-button', TSplitButton);
declare global {
  interface HTMLElementTagNameMap {
    't-split-button': TSplitButton;
  }
}
