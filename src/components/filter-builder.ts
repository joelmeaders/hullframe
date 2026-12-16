import { html, type TemplateResult } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { recoverFocus } from '../internal/floating';
import {
  conditionRow,
  firstCondition,
  type QueryField,
  type Condition,
} from '../internal/conditions';
export interface FilterGroup {
  match: 'AND' | 'OR';
  rules: (Condition | FilterGroup)[];
}
export interface SavedFilter {
  name: string;
  filter: FilterGroup;
}
/** Build nested filters and save named copies for reuse.
 * @fires {CustomEvent<FilterGroup>} t-apply - Apply this filter tree.
 * @fires {CustomEvent<{saved:SavedFilter[]}>} t-save - Updated list for application storage.
 */
export class TFilterBuilder extends HullframeElement {
  static styles = productivityStyles;
  static properties = {
    fields: { attribute: false },
    filter: { attribute: false },
    saved: { attribute: false },
    message: { state: true },
  };
  fields: QueryField[] = [];
  filter: FilterGroup = { match: 'AND', rules: [] };
  saved: SavedFilter[] = [];
  private message = '';
  private group(
    group: FilterGroup,
    fields: QueryField[],
    change: (next: FilterGroup) => void,
    depth = 0,
  ): TemplateResult {
    const add = (rule: Condition | FilterGroup) =>
      change({ ...group, rules: [...group.rules, rule] });
    return html`<fieldset class="stack" style="padding-inline:${depth > 1 ? 0 : 8}px">
      <legend>Group ${depth + 1}</legend>
      <label
        >Match<select
          @change=${(e: Event) => change({ ...group, match: (e.target as HTMLSelectElement).value as FilterGroup['match'] })}
        >
          <option value="AND" .selected=${group.match === 'AND'}>All (AND)</option>
          <option value="OR" .selected=${group.match === 'OR'}>Any (OR)</option>
        </select></label
      >
      ${group.rules.map((rule, i) => {
        const update = (next: Condition | FilterGroup) =>
          change({ ...group, rules: group.rules.map((r, j) => (i === j ? next : r)) });
        return html`<div class="stack">
          ${'rules' in rule ? this.group(rule, fields, update, depth + 1) : conditionRow(fields, rule, update)}
          <button
            aria-label=${'Remove ' + ('rules' in rule ? 'group ' : 'condition ') + (i + 1)}
            @click=${async (e: Event) => {
              const from = e.currentTarget as HTMLElement;
              const target = from.closest('fieldset')?.querySelector('select');
              change({ ...group, rules: group.rules.filter((_, j) => i !== j) });
              await this.updateComplete;
              recoverFocus(from, target);
            }}
          >
            Remove
          </button>
        </div>`;
      })}
      <div class="row">
        <button @click=${() => add(firstCondition(fields))}>Add condition</button
        ><button @click=${() => add({ match: 'OR', rules: [firstCondition(fields)] })}>
          Add group
        </button>
      </div>
    </fieldset>`;
  }
  render() {
    const fields = this.fields.filter((f) => f.operators.length);
    if (!fields.length) return 'No filter fields';
    return html`${this.group(this.filter, fields, (next) => (this.filter = next))}
      <div class="row">
        <button @click=${() => this.emit('t-apply', this.filter)}>Apply filter</button>
        <form
          class="row"
          @submit=${(e: SubmitEvent) => {
            e.preventDefault();
            const name = (e.target as HTMLFormElement).querySelector('input')!.value.trim();
            if (!name) return;
            this.saved = [
              ...this.saved.filter((s) => s.name !== name),
              { name, filter: structuredClone(this.filter) },
            ];
            this.message = 'Saved ' + name;
            this.emit('t-save', { saved: this.saved });
          }}
        >
          <label>Filter name<input required /></label><button>Save</button>
        </form>
      </div>
      <div class="row">
        ${this.saved.map(
          (s) =>
            html`<button
              @click=${() => {
                this.filter = structuredClone(s.filter);
                this.message = 'Loaded ' + s.name;
              }}
            >
              Load ${s.name}
            </button>`,
        )}
      </div>
      <span role="status">${this.message}</span>`;
  }
}
if (!customElements.get('t-filter-builder'))
  customElements.define('t-filter-builder', TFilterBuilder);
declare global {
  interface HTMLElementTagNameMap {
    't-filter-builder': TFilterBuilder;
  }
}
