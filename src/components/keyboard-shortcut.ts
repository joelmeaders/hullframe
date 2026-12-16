import { css, html } from 'lit';
import { HullframeElement } from '../internal/base';
import { terminalStyles } from '../internal/terminal-styles';
/** Display a key combination. Mod means Command on Apple platforms and Control elsewhere. */
export class TKeyboardShortcut extends HullframeElement {
  static properties = { keys: { attribute: false }, platform: {} };
  keys: string[] = [];
  /** auto, mac or pc. */
  platform = 'auto';
  static styles = [
    ...terminalStyles,
    css`
      :host {
        display: inline-block;
      }
      kbd {
        border: 1px solid var(--t-control-border);
        border-bottom-width: 3px;
        padding: 2px 6px;
        background: var(--t-raised);
      }
    `,
  ];
  render() {
    const mac =
      this.platform === 'mac' ||
      (this.platform === 'auto' && /Mac|iPhone|iPad/.test(navigator.platform));
    const keys = this.keys.map((k) =>
      k === 'Mod' ? (mac ? 'Command' : 'Ctrl') : k === 'Alt' && mac ? 'Option' : k,
    );
    return html`<span class="visually-hidden">${keys.join(' plus ')}</span
      ><span class="row" aria-hidden="true"
        >${keys.map((key, i) => html`${i ? '+' : ''}<kbd>${key}</kbd>`)}</span
      >`;
  }
}
if (!customElements.get('t-keyboard-shortcut'))
  customElements.define('t-keyboard-shortcut', TKeyboardShortcut);
declare global {
  interface HTMLElementTagNameMap {
    't-keyboard-shortcut': TKeyboardShortcut;
  }
}
