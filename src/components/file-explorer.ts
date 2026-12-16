import { html, nothing } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { repeat } from 'lit/directives/repeat.js';
import { recoverFocus } from '../internal/floating';
export interface ExplorerEntry {
  id: string;
  name: string;
  folder?: boolean;
  parent?: string;
}
/** Navigate an application-owned collection of folders and files.
 * @fires {CustomEvent<{id:string}>} t-select - Selected file or folder.
 * @fires {CustomEvent<{id:string;name:string}>} t-rename - New name for the selected entry.
 */
export class TFileExplorer extends HullframeElement {
  static styles = productivityStyles;
  static properties = {
    items: { attribute: false },
    folder: {},
    view: {},
    selected: { state: true },
    message: { state: true },
  };
  items: ExplorerEntry[] = [];
  folder = '';
  view: 'list' | 'tiles' = 'list';
  private selected = '';
  private message = '';
  private async open(folder: string, e: Event) {
    const from = e.currentTarget as HTMLElement;
    this.folder = folder;
    this.selected = '';
    this.message = '';
    await this.updateComplete;
    recoverFocus(from, this.renderRoot.querySelector<HTMLElement>('strong'));
  }
  private rename(item: ExplorerEntry, e: SubmitEvent) {
    e.preventDefault();
    const input = (e.target as HTMLFormElement).querySelector('input')!;
    const name = input.value.trim();
    if (
      !name ||
      this.items.some((i) => i !== item && i.parent === item.parent && i.name === name)
    ) {
      this.message = 'Enter a unique, nonempty name.';
      input.focus();
      return;
    }
    this.items = this.items.map((i) => (i === item ? { ...i, name } : i));
    input.value = name;
    this.message = 'Renamed to ' + name;
    this.emit('t-rename', { id: item.id, name });
  }
  render() {
    const current = this.items.find((i) => i.id === this.folder && i.folder);
    const visible = this.items.filter((i) => (i.parent ?? '') === (current?.id ?? ''));
    const selected = visible.find((i) => i.id === this.selected);
    return html`<div class="row">
        <button ?disabled=${!current} @click=${(e: Event) => this.open(current?.parent ?? '', e)}>
          Up</button
        ><strong tabindex="-1">${current?.name ?? 'Root'}</strong>
        <button
          aria-pressed=${String(this.view === 'tiles')}
          @click=${() => (this.view = this.view === 'tiles' ? 'list' : 'tiles')}
        >
          Tile view
        </button>
      </div>
      <div class=${this.view === 'tiles' ? 'columns' : 'stack'}>
        ${
          visible.length
            ? repeat(
                visible,
                (i) => i.id,
                (i) =>
                  html`<div class="box row">
                    <button
                      aria-pressed=${String(i === selected)}
                      @click=${() => {
                        this.selected = i.id;
                        this.message = '';
                        this.emit('t-select', { id: i.id });
                      }}
                    >
                      ${i.folder ? 'Folder' : 'File'} · ${i.name}
                    </button>
                    ${i.folder ? html`<button aria-label=${'Open ' + i.name} @click=${(e: Event) => this.open(i.id, e)}>Open</button>` : nothing}
                  </div>`,
              )
            : 'Empty folder'
        }
      </div>
      ${
        selected
          ? html`<form class="row" @submit=${(e: SubmitEvent) => this.rename(selected, e)}>
              <label>Name<input required .value=${selected.name} /></label><button>Rename</button>
            </form>`
          : nothing
      }
      <span role="status">${this.message}</span>`;
  }
}
if (!customElements.get('t-file-explorer')) customElements.define('t-file-explorer', TFileExplorer);
declare global {
  interface HTMLElementTagNameMap {
    't-file-explorer': TFileExplorer;
  }
}
