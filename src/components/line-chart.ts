import type { PropertyValues } from 'lit';
import { HullframeElement } from '../internal/base';
import { preparePlot, seriesPlot, plotStyles, type Series } from '../internal/series';
/** Multiple line series with a movable crosshair. */
export class TLineChart extends HullframeElement {
  static properties = {
    label: {},
    series: { attribute: false },
    labels: { attribute: false },
    cursor: { state: true },
  };
  label = 'History';
  /** Replace this array to update the plot. Use equal lengths and finite samples. */
  series: Series[] = [];
  /** Names in sample order. */
  labels: string[] = [];

  private cursor?: number;
  static styles = plotStyles;
  private chart: ReturnType<typeof preparePlot>;
  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has('series')) this.chart = preparePlot(this.series, false, false);
    if (!this.chart || (this.cursor !== undefined && this.cursor >= this.series[0].values.length))
      this.cursor = undefined;
  }
  render() {
    return seriesPlot(
      this,
      this.label,
      this.series,
      this.labels,
      this.cursor,
      (i) => (this.cursor = i),
      this.chart,
    );
  }
}
if (!customElements.get('t-line-chart')) customElements.define('t-line-chart', TLineChart);
declare global {
  interface HTMLElementTagNameMap {
    't-line-chart': TLineChart;
  }
}
