import { PeriodicExportingMetricReader } from "@opentelemetry/sdk-metrics";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import { HostMetrics } from "@opentelemetry/host-metrics";

/**
 *
 * @param serviceName The name of the micro-service, for example management-server.
 * HostMetrics provides group metrics like cpu , memory related metrics for both the system and a process.
 */
export function startDefaultMetrics(serviceName: string) {
  new HostMetrics({
    name: serviceName,
    metricGroups: [
      "system.cpu",
      "system.memory",
      "system.network",
      "process.cpu",
      "process.memory",
    ],
  }).start();
}
/**
 * OTLPMetricExporter - Encodes and sends metrics using HTTP/protobuf to the export url
 * PeriodicExportingMetricReader - Collects metrics and triggers export
 */
export function createMetricReader(
  metricsExporterUrl?: string,
  exportIntervalMs = 1000,
) {
  const metricExporter = new OTLPMetricExporter({
    url: metricsExporterUrl,
  });

  return new PeriodicExportingMetricReader({
    exporter: metricExporter,
    exportIntervalMillis: exportIntervalMs,
  });
}
