import { css, html } from 'lit';
import { baseStyles, HullframeElement } from '../internal/base';
import './menu';
import type { MenuOption } from './menu';
export type ContextAction = MenuOption;
/**
 * Context actions beside a target. Open with the named button, right click, Shift+F10 or a touch hold.
 * @slot - Non-interactive content that owns these actions.
 * @fires {CustomEvent<{value:string;option:ContextAction}>} t-select - Selected leaf action.
 * @csspart target - Context surface.
 * @csspart trigger - Visible menu button.
 */
export class TContextMenu extends HullframeElement {
  static properties = {
    label: {},
    options: { attribute: false },
    disabled: { type: Boolean, reflect: true },
  };
  label = 'Actions';
  options: MenuOption[] = [];
  disabled = false;
  private touch?: PointerEvent;
  private timer?: ReturnType<typeof setTimeout>;
  private cancel() {
    this.touch = undefined;
    clearTimeout(this.timer);
  }
  disconnectedCallback() {
    this.cancel();
    super.disconnectedCallback();
  }
  private open(event: MouseEvent) {
    if (this.disabled) return;
    event.preventDefault();
    this.cancel();
    this.renderRoot.querySelector('t-menu')!.openAt(event.clientX, event.clientY);
  }
  private hold(event: PointerEvent) {
    this.cancel();
    if (event.pointerType === 'touch' && event.isPrimary && !this.disabled) {
      // Suppress the compatibility mouse press that would blur the menu on release.
      event.preventDefault();
      this.touch = event;
      this.timer = setTimeout(() => this.open(event), 600);
    }
  }
  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        max-width: 100%;
      }
      .row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
      }
      [part='target'] {
        flex: 1 1 8rem;
        overflow-wrap: anywhere;
        padding: 10px;
        border: 1px dashed var(--t-border);
        -webkit-touch-callout: none;
        user-select: none;
      }
    `,
  ];
  render() {
    return html`<div
      class="row"
      @keydown=${(e: KeyboardEvent) => {
        if (!this.disabled && (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10'))) {
          e.preventDefault();
          this.renderRoot.querySelector('t-menu')!.open = true;
        }
      }}
    >
      <div
        part="target"
        @contextmenu=${this.open}
        @pointerdown=${this.hold}
        @pointercancel=${this.cancel}
        @pointerleave=${this.cancel}
        @pointerup=${this.cancel}
        @pointermove=${(e: PointerEvent) => {
          if (
            this.touch &&
            Math.hypot(e.clientX - this.touch.clientX, e.clientY - this.touch.clientY) > 8
          )
            this.cancel();
        }}
      >
        <slot></slot>
      </div>
      <t-menu
        exportparts="trigger"
        .label=${this.label}
        .options=${this.options}
        .disabled=${this.disabled}
      ></t-menu>
    </div>`;
  }
}
if (!customElements.get('t-context-menu')) customElements.define('t-context-menu', TContextMenu);
declare global {
  interface HTMLElementTagNameMap {
    't-context-menu': TContextMenu;
  }
}
