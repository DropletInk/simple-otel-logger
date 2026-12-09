import { NodeSDK } from "@opentelemetry/sdk-node";
import { ATTR_SERVICE_NAME } from "@opentelemetry/semantic-conventions";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import {
  SimpleSpanProcessor,
  ConsoleSpanExporter,
  SpanProcessor,
} from "@opentelemetry/sdk-trace-base";
import { BatchSpanProcessor } from "@opentelemetry/sdk-trace-base";
import { PeriodicExportingMetricReader } from "@opentelemetry/sdk-metrics";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import {
  LoggerProvider,
  BatchLogRecordProcessor,
  SimpleLogRecordProcessor,
  LogRecordProcessor,
} from "@opentelemetry/sdk-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { logs } from "@opentelemetry/api-logs";
import { HostMetrics } from "@opentelemetry/host-metrics";
import {
  SingleLineJsonLogRecordExporter,
  MultiLineJsonLogRecordExporter,
} from "./console-exporters.js";

let started = false;
function startDefaultMetrics(serviceName: string) {
  new HostMetrics({ name: serviceName }).start();
}

export interface TelemetryConfig {
  serviceName: string;
  environment?: string;
  exporterUrl: string;
  metricsExporterUrl?: string;
  logsExporterUrl?: string;
  metricsExportIntervalinMS?: number;
}

function buildLogProcessors(config: TelemetryConfig): LogRecordProcessor[] {
  const logProcessors: LogRecordProcessor[] = [];

  if (config.environment === "development") {
    logProcessors.push(
      new SimpleLogRecordProcessor(new MultiLineJsonLogRecordExporter()),
    );
  } else if (process.env.OTEL_LOG_CONSOLE === "true") {
    logProcessors.push(
      new SimpleLogRecordProcessor(new SingleLineJsonLogRecordExporter()),
    );
  }

  if (config.logsExporterUrl) {
    logProcessors.push(
      new BatchLogRecordProcessor(
        new OTLPLogExporter({ url: config.logsExporterUrl }),
      ),
    );
  }

  return logProcessors;
}

function createMetricReader(config: TelemetryConfig) {
  const metricExporter = new OTLPMetricExporter({
    url: config.metricsExporterUrl,
  });

  return new PeriodicExportingMetricReader({
    exporter: metricExporter,
    exportIntervalMillis: config.metricsExportIntervalinMS ?? 1000,
  });
}

export function initTelemetry(config: TelemetryConfig) {
  if (started) return;

  const traceExporter = new OTLPTraceExporter({
    url: config.exporterUrl,
  });

  const metricExporter = new OTLPMetricExporter({
    url: config.metricsExporterUrl,
  });

  const metricReader = createMetricReader(config);

  const resource = resourceFromAttributes({
    [ATTR_SERVICE_NAME]: config.serviceName,
    "deployment.environment": config.environment ?? "dev",
  });

  const loggerProvider = new LoggerProvider({
    resource,
    processors: buildLogProcessors(config),
  });

  logs.setGlobalLoggerProvider(loggerProvider);

  const sdk = new NodeSDK({
    resource,
    spanProcessor: new BatchSpanProcessor(traceExporter),
    metricReader,
    instrumentations: [getNodeAutoInstrumentations()],
  });

  sdk.start();
  startDefaultMetrics(config.serviceName);
  started = true;
}

export function getTelemetrySdkInitializer(config: TelemetryConfig) {
  if (started) return;

  const traceExporter = new OTLPTraceExporter({
    url: config.exporterUrl,
  });

  const metricExporter = new OTLPMetricExporter({
    url: config.metricsExporterUrl,
  });

  const metricReader = createMetricReader(config);

  const resource = resourceFromAttributes({
    [ATTR_SERVICE_NAME]: config.serviceName,
    "deployment.environment": config.environment ?? "dev",
  });

  const spanProcessors: SpanProcessor[] = [
    new BatchSpanProcessor(traceExporter),
  ];

  if (
    config.environment !== "production" ||
    process.env.OTEL_LOG_CONSOLE === "true"
  ) {
    spanProcessors.push(new SimpleSpanProcessor(new ConsoleSpanExporter()));
  }

  const loggerProvider = new LoggerProvider({
    resource,
    processors: buildLogProcessors(config),
  });

  logs.setGlobalLoggerProvider(loggerProvider);

  const sdk = new NodeSDK({
    resource,
    spanProcessors,
    metricReader,
    instrumentations: [getNodeAutoInstrumentations()],
  });

  return () => {
    sdk.start();
    startDefaultMetrics(config.serviceName);
    started = true;
  };
}
