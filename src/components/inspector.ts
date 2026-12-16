import { html } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { repeat } from 'lit/directives/repeat.js';
import './property-grid';
import type { PropertyField } from './property-grid';
export interface InspectorGroup {
  label: string;
  fields: PropertyField[];
}
export interface InspectorEdit {
  group: string;
  key: string;
  value: string | number | boolean;
}
/** Inspect grouped application settings.
 * @fires {CustomEvent<InspectorEdit>} t-change - Group, field key and new value.
 */
export class TInspector extends HullframeElement {
  static styles = productivityStyles;
  static properties = { groups: { attribute: false } };
  /** Use unique group labels and stable field keys. */
  groups: InspectorGroup[] = [];
  private edit(group: InspectorGroup, event: CustomEvent<PropertyField>) {
    event.stopPropagation();
    const field = event.detail;
    this.groups = this.groups.map((g) =>
      g === group ? { ...g, fields: g.fields.map((f) => (f.key === field.key ? field : f)) } : g,
    );
    this.emit('t-change', { group: group.label, key: field.key, value: field.value });
  }
  render() {
    return this.groups.length
      ? repeat(
          this.groups,
          (g) => g.label,
          (g) =>
            html`<t-property-grid
              .label=${g.label}
              .fields=${g.fields}
              @t-edit=${(e: CustomEvent<PropertyField>) => this.edit(g, e)}
            ></t-property-grid>`,
        )
      : 'Nothing selected';
  }
}
if (!customElements.get('t-inspector')) customElements.define('t-inspector', TInspector);
declare global {
  interface HTMLElementTagNameMap {
    't-inspector': TInspector;
  }
}
