import { css, html, type PropertyValues } from 'lit';
import { HullframeElement } from '../internal/base';
import { terminalStyles } from '../internal/terminal-styles';
import './command-input';
/** Interactive text console with a bounded transcript.
 * @fires {CustomEvent<{value:string;command:string;args:string[]}>} t-command - Submitted text, command name and arguments. The application handles the command.
 */
export class TTerminal extends HullframeElement {
  static properties = {
    label: {},
    prompt: {},
    suggestions: { attribute: false },
    output: { attribute: false },
    disabled: { type: Boolean },
    limit: { type: Number },
  };
  label = 'Console';
  prompt = '$';
  suggestions: string[] = [];
  /** Replace this array to supply an initial or updated transcript. */
  output: string[] = [];
  disabled = false;
  limit = 500;
  static styles = [
    ...terminalStyles,
    css`
      .panel {
        min-height: 9rem;
      }
      .panel > div {
        min-height: 1.5em;
        white-space: pre-wrap;
      }
      .echo {
        color: var(--t-accent);
      }
    `,
  ];
  focus(options?: FocusOptions) {
    this.shadowRoot?.querySelector('t-command-input')?.focus(options);
  }
  private get capacity() {
    return Math.max(1, Math.floor(this.limit) || 1);
  }
  /** Append plain text and keep the newest entries. */
  write(text: string) {
    this.output = [...this.output.slice(Math.max(0, this.output.length - this.capacity + 1)), text];
  }
  /** Clear the transcript while retaining command history. */
  clear() {
    this.output = [];
  }
  protected updated(changed: PropertyValues<this>) {
    if (!changed.has('output')) return;
    const log = this.renderRoot.querySelector<HTMLElement>('[role=log]')!;
    log.scrollTop = log.scrollHeight;
  }
  render() {
    return html`<div class="panel" role="log" tabindex="0" aria-label=${this.label}>
        ${this.output.slice(-this.capacity).map((line) => html`<div class=${line.startsWith(this.prompt + ' ') ? 'echo' : ''}>${line}</div>`)}
      </div>
      <t-command-input
        .prompt=${this.prompt}
        .suggestions=${this.suggestions}
        .disabled=${this.disabled}
        @t-command=${(e: CustomEvent<{ value: string }>) => this.write(this.prompt + ' ' + e.detail.value)}
      ></t-command-input>`;
  }
}
if (!customElements.get('t-terminal')) customElements.define('t-terminal', TTerminal);
declare global {
  interface HTMLElementTagNameMap {
    't-terminal': TTerminal;
  }
}
