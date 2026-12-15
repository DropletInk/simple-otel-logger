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
import { resourceFromAttributes } from "@opentelemetry/resources";
import {
  LoggerProvider,
  BatchLogRecordProcessor,
  SimpleLogRecordProcessor,
  LogRecordProcessor,
} from "@opentelemetry/sdk-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { logs } from "@opentelemetry/api-logs";
import { Attributes } from "@opentelemetry/api";
import {
  SingleLineJsonLogRecordExporter,
  MultiLineJsonLogRecordExporter,
} from "./console-exporters.js";
import { createMetricReader, startDefaultMetrics } from "./default-metrics.js";
import { configureEventMetricLogging } from "./custom-metrics.js";

let started = false;

export interface TelemetryConfig {
  serviceName?: string;
  environment?: string;
  exporterUrl?: string;
  metricsExporterUrl?: string;
  logsExporterUrl?: string;
  metricsExportIntervalinMS?: number;
  resourceAttributes?: Attributes;
  metricsLogging?: {
    metricNames: string[];
    mode?: "periodic" | "event";
  };
}

interface ResolvedTelemetryConfig extends TelemetryConfig {
  serviceName: string;
  environment: string;
  exporterUrl: string;
}

function resolveTelemetryConfig(
  config: TelemetryConfig,
): ResolvedTelemetryConfig {
  const exporterUrl =
    config.exporterUrl ?? process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;

  if (!exporterUrl) {
    throw new Error("OTEL_EXPORTER_OTLP_TRACES_ENDPOINT is missing");
  }

  return {
    ...config,
    serviceName:
      config.serviceName ?? process.env.OTEL_SERVICE_NAME ?? "unknown service",
    environment: config.environment ?? process.env.NODE_ENV ?? "development",
    exporterUrl,
    metricsExporterUrl:
      config.metricsExporterUrl ??
      process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT,
    logsExporterUrl:
      config.logsExporterUrl ?? process.env.OTEL_EXPORTER_OTLP_LOGS_ENDPOINT,
    metricsExportIntervalinMS:
      config.metricsExportIntervalinMS ??
      Number(process.env.OTEL_METRICS_EXPORT_INTERVAL ?? 1000),
  };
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

export function initTelemetry(config: TelemetryConfig = {}) {
  if (started) return;

  const resolvedConfig = resolveTelemetryConfig(config);

  configureEventMetricLogging(
    resolvedConfig.metricsLogging?.mode === "event",
    resolvedConfig.metricsLogging?.metricNames ?? [],
  );

  const traceExporter = new OTLPTraceExporter({
    url: resolvedConfig.exporterUrl,
  });

  const metricReader = createMetricReader(
    resolvedConfig.metricsExporterUrl,
    resolvedConfig.metricsExportIntervalinMS,
    resolvedConfig.metricsLogging?.mode === "periodic"
      ? resolvedConfig.metricsLogging?.metricNames
      : [],
  );

  const resource = resourceFromAttributes({
    ...resolvedConfig.resourceAttributes,
    [ATTR_SERVICE_NAME]: resolvedConfig.serviceName,
    "deployment.environment": resolvedConfig.environment,
  });

  const loggerProvider = new LoggerProvider({
    resource,
    processors: buildLogProcessors(resolvedConfig),
  });

  logs.setGlobalLoggerProvider(loggerProvider);

  const sdk = new NodeSDK({
    resource,
    spanProcessor: new BatchSpanProcessor(traceExporter),
    metricReader,
    instrumentations: [getNodeAutoInstrumentations()],
  });

  sdk.start();
  startDefaultMetrics(resolvedConfig.serviceName);
  started = true;
}

export function getTelemetrySdkInitializer(config: TelemetryConfig = {}) {
  if (started) return;

  const resolvedConfig = resolveTelemetryConfig(config);

  configureEventMetricLogging(
    resolvedConfig.metricsLogging?.mode === "event",
    resolvedConfig.metricsLogging?.metricNames ?? [],
  );

  const traceExporter = new OTLPTraceExporter({
    url: resolvedConfig.exporterUrl,
  });

  const metricReader = createMetricReader(
    resolvedConfig.metricsExporterUrl,
    resolvedConfig.metricsExportIntervalinMS,
    resolvedConfig.metricsLogging?.mode === "periodic"
      ? resolvedConfig.metricsLogging?.metricNames
      : [],
  );

  const resource = resourceFromAttributes({
    ...resolvedConfig.resourceAttributes,
    [ATTR_SERVICE_NAME]: resolvedConfig.serviceName,
    "deployment.environment": resolvedConfig.environment,
  });

  const spanProcessors: SpanProcessor[] = [
    new BatchSpanProcessor(traceExporter),
  ];

  if (
    resolvedConfig.environment !== "production" ||
    process.env.OTEL_LOG_CONSOLE === "true"
  ) {
    spanProcessors.push(new SimpleSpanProcessor(new ConsoleSpanExporter()));
  }

  const loggerProvider = new LoggerProvider({
    resource,
    processors: buildLogProcessors(resolvedConfig),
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
    startDefaultMetrics(resolvedConfig.serviceName);
    started = true;
  };
}
