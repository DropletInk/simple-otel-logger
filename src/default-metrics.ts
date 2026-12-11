import { PeriodicExportingMetricReader } from "@opentelemetry/sdk-metrics";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import { HostMetrics } from "@opentelemetry/host-metrics";
import { metrics } from "@opentelemetry/api";
import { MetricLoggingExporter } from "./metric-logging-exporter.js";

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

  const meter = metrics.getMeter(serviceName);

  // Node.js heap memory currently used.
  meter
    .createObservableGauge("process.runtime.nodejs.memory.heap.used", {
      description: "Memory currently used by the Node.js heap",
      unit: "By",
    })
    .addCallback((result) => {
      result.observe(process.memoryUsage().heapUsed);
    });

  // Total Node.js heap memory allocated.
  meter
    .createObservableGauge("process.runtime.nodejs.memory.heap.total", {
      description: "Total memory allocated for the Node.js heap",
      unit: "By",
    })
    .addCallback((result) => {
      result.observe(process.memoryUsage().heapTotal);
    });

  // Memory used by C++ objects associated with JavaScript objects.
  meter
    .createObservableGauge("process.runtime.nodejs.memory.external", {
      description: "Memory used by external objects",
      unit: "By",
    })
    .addCallback((result) => {
      result.observe(process.memoryUsage().external);
    });

  // Time since the Node.js process started.
  meter
    .createObservableGauge("process.uptime", {
      description: "Time since the process started",
      unit: "s",
    })
    .addCallback((result) => {
      result.observe(process.uptime());
    });
}

/**
 * OTLPMetricExporter - Encodes and sends metrics using HTTP/protobuf to the export url
 * PeriodicExportingMetricReader - Collects metrics and triggers export
 */
export function createMetricReader(
  metricsExporterUrl?: string,
  exportIntervalMs = 1000,
  metricNames: string[] = [],
) {
  const otlpMetricExporter = new OTLPMetricExporter({
    url: metricsExporterUrl,
  });

  const metricExporter =
    metricNames.length > 0
      ? new MetricLoggingExporter(otlpMetricExporter, metricNames)
      : otlpMetricExporter;

  return new PeriodicExportingMetricReader({
    exporter: metricExporter,
    exportIntervalMillis: exportIntervalMs,
  });
}
