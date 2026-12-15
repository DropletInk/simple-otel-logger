import type { PushMetricExporter } from "@opentelemetry/sdk-metrics";
import type { ResourceMetrics } from "@opentelemetry/sdk-metrics";
import type { ExportResult } from "@opentelemetry/core";
import type { AnyValueMap } from "@opentelemetry/api-logs";
import { OtelLogger } from "./logger.js";

export class MetricLoggingExporter implements PushMetricExporter {
  private logger = new OtelLogger();

  constructor(
    private metricExporter: PushMetricExporter,
    private metricNames: string[],
  ) {}

  export(
    metrics: ResourceMetrics,
    resultCallback: (result: ExportResult) => void,
  ): void {
    const selectedMetrics: AnyValueMap = {};

    for (const scopeMetric of metrics.scopeMetrics) {
      for (const metric of scopeMetric.metrics) {
        const metricName = metric.descriptor.name;
        // These values correspond to the SDK's DataPointType.HISTOGRAM and DataPointType.EXPONENTIAL_HISTOGRAM
        if (metric.dataPointType === 0 || metric.dataPointType === 1) {
          continue;
        }

        if (!this.metricNames.includes(metricName)) {
          continue;
        }

        selectedMetrics[metricName] = metric.dataPoints.map((dataPoint) => ({
          attributes: { ...dataPoint.attributes },
          value: dataPoint.value,
        }));
      }
    }

    if (Object.keys(selectedMetrics).length > 0) {
      this.logger.info("Metric values collected", {
        eventName: "MetricData",
        metrics: selectedMetrics,
      });
    }

    this.metricExporter.export(metrics, resultCallback);
  }

  forceFlush(): Promise<void> {
    return this.metricExporter.forceFlush();
  }

  shutdown(): Promise<void> {
    return this.metricExporter.shutdown();
  }
}
