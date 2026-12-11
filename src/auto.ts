import dotenv from "dotenv";

dotenv.config();
import { getTelemetrySdkInitializer, initTelemetry } from "./telemetry.js";
const traceUrl = process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;
const metricURL = process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT;
const logsURL = process.env.OTEL_EXPORTER_OTLP_LOGS_ENDPOINT;
const exportMetricsInterval = Number(
  process.env.OTEL_METRICS_EXPORT_INTERVAL ?? 1000,
);
const metricsLoggingEnabled = process.env.OTEL_METRICS_LOGGING === "true";
const metricsLoggingMode: "event" | "periodic" =
  process.env.OTEL_METRICS_LOGGING_MODE === "event" ? "event" : "periodic";

const metricNames = (process.env.OTEL_METRICS_LOGGING_NAMES ?? "")
  .split(",")
  .map((name) => name.trim())
  .filter(Boolean);

if (!traceUrl) {
  throw new Error("OTEL_EXPORTER_OTLP_TRACES_ENDPOINT is missing");
}

const config = {
  serviceName: process.env.OTEL_SERVICE_NAME || "unknown service",
  environment: process.env.NODE_ENV || "development",
  exporterUrl: traceUrl,
  metricsExporterUrl: metricURL,
  logsExporterUrl: logsURL,
  metricsExportIntervalinMS: exportMetricsInterval,
  metricsLogging: metricsLoggingEnabled
    ? { metricNames, mode: metricsLoggingMode }
    : undefined,
};

if (config.serviceName) {
  initTelemetry(config);
}
