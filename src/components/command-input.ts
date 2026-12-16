import { css, html, nothing, type PropertyValues } from 'lit';
import { HullframeElement } from '../internal/base';
import { terminalStyles } from '../internal/terminal-styles';

import { repeat } from 'lit/directives/repeat.js';
import { recoverFocus } from '../internal/floating';
import { live } from 'lit/directives/live.js';
/** Edit commands with history and prefix completion.
 * @fires {CustomEvent<{value:string;command:string;args:string[]}>} t-command - Submitted text, command name and arguments. The application handles the command.
 */
export class TCommandInput extends HullframeElement {
  static properties = {
    label: {},
    prompt: {},
    value: {},
    suggestions: { attribute: false },
    history: { attribute: false },
    disabled: { type: Boolean },
  };
  label = 'Command';
  prompt = '$';
  value = '';
  /** Complete the full line, including arguments. */
  suggestions: string[] = [];
  /** Oldest first. Submissions retain the last 100 entries. */
  history: string[] = [];
  disabled = false;
  private offset = 0;
  private draft = '';
  static styles = [
    ...terminalStyles,
    css`
      input {
        flex: 1 1 8rem;
      }
      small {
        display: block;
        margin-block-start: 6px;
      }
      .matches {
        margin-top: 8px;
      }
    `,
  ];
  focus(options?: FocusOptions) {
    this.shadowRoot?.querySelector('input')?.focus(options);
  }
  protected update(changed: PropertyValues<this>) {
    const focused = this.shadowRoot?.activeElement as HTMLButtonElement | null;
    const suggestion = focused?.closest('.matches') ? focused.textContent : undefined;
    super.update(changed);
    if (suggestion) {
      const next = Array.from(
        this.shadowRoot!.querySelectorAll<HTMLButtonElement>('.matches button'),
      ).find((el) => el.textContent === suggestion);
      recoverFocus(focused!, next ?? this.shadowRoot!.querySelector('input'));
    }
  }
  private complete(text: string) {
    this.value = text;
    this.offset = 0;
    this.focus();
  }
  private key(e: KeyboardEvent, first?: string) {
    if (e.isComposing) return;
    const field = e.target as HTMLInputElement;
    if (e.key === 'Enter') {
      e.preventDefault();
      this.submit();
      return;
    }
    if (e.key === 'ArrowRight' && first && field.selectionStart === this.value.length) {
      e.preventDefault();
      this.complete(first);
      return;
    }
    if (e.key === 'Escape') {
      this.complete(this.offset ? this.draft : '');
      return;
    }
    if (!this.history.length || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    if (!this.offset) this.draft = this.value;
    this.offset = Math.max(
      0,
      Math.min(this.history.length, this.offset + (e.key === 'ArrowUp' ? 1 : -1)),
    );
    this.value = this.offset ? this.history.at(-this.offset)! : this.draft;
  }
  private submit() {
    const value = this.value.trim();
    if (!value || this.disabled) return;
    // Quotes keep spaces within a single argument. No expansion or execution.
    const [command, ...args] = Array.from(
      value.matchAll(/(?:"[^"]*"|'[^']*'|[^\s"']+|["'])+/g),
      (m) => m[0].replace(/"([^"]*)"|'([^']*)'/g, '$1$2'),
    );
    if (this.history.at(-1) !== value) this.history = [...this.history.slice(-99), value];
    this.complete('');
    this.emit('t-command', { value, command, args });
  }
  render() {
    const matches: string[] = [];
    if (this.value && !this.disabled)
      for (const option of this.suggestions) {
        if (option !== this.value && option.startsWith(this.value) && !matches.includes(option))
          matches.push(option);
        if (matches.length === 5) break;
      }
    return html`<div class="row">
        <strong aria-hidden="true">${this.prompt}</strong>
        <input
          aria-label=${this.label}
          aria-describedby="keys"
          placeholder=${this.label}
          autocomplete="off"
          spellcheck="false"
          .value=${live(this.value)}
          ?disabled=${this.disabled}
          @input=${(e: Event) => {
            this.value = (e.target as HTMLInputElement).value;
            this.offset = 0;
          }}
          @keydown=${(e: KeyboardEvent) => this.key(e, matches[0])}
        />
        <button
          ?disabled=${this.disabled || !this.value.trim()}
          @click=${this.submit}
          type="button"
        >
          Run
        </button>
      </div>
      <small id="keys">Up / Down history / Right complete / Enter run</small>
      <span class="visually-hidden" role="status"
        >${matches.length ? 'Suggested ' + matches[0] : ''}</span
      >
      ${
        matches.length
          ? html`<div class="row matches">
              ${repeat(
                matches,
                (text) => text,
                (text) =>
                  html`<button type="button" @click=${() => this.complete(text)}>${text}</button>`,
              )}
            </div>`
          : nothing
      }`;
  }
}
if (!customElements.get('t-command-input')) customElements.define('t-command-input', TCommandInput);
declare global {
  interface HTMLElementTagNameMap {
    't-command-input': TCommandInput;
  }
}
