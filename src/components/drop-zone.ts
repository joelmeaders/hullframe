import { html, nothing } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
/** Pick files by browsing or dropping. The application owns the upload.
 * @fires {CustomEvent<{files:File[]}>} t-files - Files to upload.
 */
export class TDropZone extends HullframeElement {
  static styles = productivityStyles;
  static properties = {
    label: {},
    multiple: { type: Boolean },
    disabled: { type: Boolean },
    progress: { type: Number },
    files: { state: true },
  };
  label = 'Choose files or drop them here';
  multiple = false;
  disabled = false;
  /** Set from 0 to 100 during upload. Leave unset before upload. */
  progress?: number;
  private files: File[] = [];
  private choose(list: FileList | null) {
    if (this.disabled || !list?.length) return;
    this.files = Array.from(list).slice(0, this.multiple ? list.length : 1);
    this.progress = undefined;
    this.emit('t-files', { files: this.files });
  }
  render() {
    return html`<label
        class="box"
        @dragover=${(e: DragEvent) => e.preventDefault()}
        @drop=${(e: DragEvent) => {
          e.preventDefault();
          this.choose(e.dataTransfer?.files ?? null);
        }}
      >
        ${this.label}<input
          type="file"
          ?multiple=${this.multiple}
          ?disabled=${this.disabled}
          @change=${(e: Event) => {
            const input = e.target as HTMLInputElement;
            this.choose(input.files);
            input.value = '';
          }}
      /></label>
      <span role="status"
        >${this.files.map((f) => f.name).join(', ')}
        ${this.progress === 100 ? 'Upload complete' : ''}</span
      >
      ${this.progress !== undefined && Number.isFinite(this.progress) ? html`<label>Upload progress · ${Math.min(100, Math.max(0, this.progress))}%<progress max="100" value=${this.progress}></progress></label>` : nothing}`;
  }
}
if (!customElements.get('t-drop-zone')) customElements.define('t-drop-zone', TDropZone);
declare global {
  interface HTMLElementTagNameMap {
    't-drop-zone': TDropZone;
  }
}
