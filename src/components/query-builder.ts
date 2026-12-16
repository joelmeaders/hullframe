import { html } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { recoverFocus } from '../internal/floating';
import {
  conditionRow,
  firstCondition,
  type QueryField,
  type Condition,
} from '../internal/conditions';
export type QueryRule = Condition;
/** Compose a structured query without executing it.
 * @fires {CustomEvent<{rules:QueryRule[]}>} t-query - Run requested with the current rules.
 */
export class TQueryBuilder extends HullframeElement {
  static styles = productivityStyles;
  static properties = { fields: { attribute: false }, rules: { attribute: false } };
  fields: QueryField[] = [];
  rules: Condition[] = [];
  private async removeRule(index: number, e: Event) {
    const from = e.currentTarget as HTMLElement;
    this.rules = this.rules.filter((_, i) => i !== index);
    await this.updateComplete;
    recoverFocus(
      from,
      this.renderRoot.querySelectorAll<HTMLButtonElement>('.remove')[index] ??
        this.renderRoot.querySelector('.add'),
    );
  }
  render() {
    const fields = this.fields.filter((f) => f.operators.length);
    if (!fields.length) return 'No query fields';
    return html`${this.rules.map(
        (rule, i) =>
          html`<fieldset class="row">
            <legend>Condition ${i + 1}</legend>
            ${conditionRow(fields, rule, (next) => (this.rules = this.rules.map((r, j) => (j === i ? next : r))))}
            <button
              class="remove"
              aria-label=${'Remove condition ' + (i + 1)}
              @click=${(e: Event) => this.removeRule(i, e)}
            >
              Remove
            </button>
          </fieldset>`,
      )}
      <div class="row">
        <button class="add" @click=${() => (this.rules = [...this.rules, firstCondition(fields)])}>
          Add condition
        </button>
        <button @click=${() => this.emit('t-query', { rules: this.rules })}>Run query</button>
      </div>`;
  }
}
if (!customElements.get('t-query-builder')) customElements.define('t-query-builder', TQueryBuilder);
declare global {
  interface HTMLElementTagNameMap {
    't-query-builder': TQueryBuilder;
  }
}
