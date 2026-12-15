import { metrics } from "@opentelemetry/api";
import { Attributes } from "@opentelemetry/api";

const meter = metrics.getMeter("dropletink/simple-otel-logger");

export interface CustomMetricsOptions {
  description?: string;
  unit?: string;
}

/**
 *  Counts events. Only increase
 * @param name name of the metrics defined in the micro-service
 * @param options it carries optional fields like description & unit of the metric
 * @returns
 */
export function createCounter(name: string, options?: CustomMetricsOptions) {
  const counter = meter.createCounter(name, options);

  return {
    add(value: number, attributes?: Attributes) {
      counter.add(value, attributes);
      recordEventMetric(name, value, "sum");
    },
  };
}

export function createObservableCounter(
  name: string,
  options?: CustomMetricsOptions,
) {
  return meter.createObservableCounter(name, options);
}

/**
 * Measures distributions of values.
 * @param name name of the metrics defined in the micro-service
 * @param options it carries optional fields like description & unit of the metric
 * @returns
 */
export function createHistogram(name: string, options?: CustomMetricsOptions) {
  return meter.createHistogram(name, options);
}

/**
 * Observes values that can increase or decrease.
 * @param name name of the metrics defined in the micro-service
 * @param options it carries optional fields like description & unit of the metric
 * @returns
 */
export function createGauge(name: string, options?: CustomMetricsOptions) {
  return meter.createGauge(name, options);
}

export function createObservableGauge(
  name: string,
  options?: CustomMetricsOptions,
) {
  return meter.createObservableGauge(name, options);
}

export function createUpDownCounter(
  name: string,
  options?: CustomMetricsOptions,
) {
  return meter.createUpDownCounter(name, options);
}

export function createObservableUpDownCounter(
  name: string,
  options?: CustomMetricsOptions,
) {
  return meter.createObservableUpDownCounter(name, options);
}

type EventMetricAggregation = "sum" | "latest";

let eventMetricLoggingEnabled = false;
let eventMetricNames = new Set<string>();

const pendingEventMetrics: Record<string, number> = {};

export function configureEventMetricLogging(
  enabled: boolean,
  metricNames: string[],
): void {
  eventMetricLoggingEnabled = enabled;
  eventMetricNames = new Set(metricNames);
  Object.keys(pendingEventMetrics).forEach(
    (name) => delete pendingEventMetrics[name],
  );
}

export function recordEventMetric(
  name: string,
  value: number,
  aggregation: EventMetricAggregation,
): void {
  if (!eventMetricLoggingEnabled || !eventMetricNames.has(name)) {
    return;
  }

  if (aggregation === "latest") {
    pendingEventMetrics[name] = value;
  } else {
    pendingEventMetrics[name] = (pendingEventMetrics[name] ?? 0) + value;
  }
}

export function consumeEventMetrics(): Record<string, number> | undefined {
  const metrics = { ...pendingEventMetrics };

  Object.keys(pendingEventMetrics).forEach(
    (name) => delete pendingEventMetrics[name],
  );

  return Object.keys(metrics).length > 0 ? metrics : undefined;
}
