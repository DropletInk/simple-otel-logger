import { metrics } from "@opentelemetry/api";

const meter = metrics.getMeter("dropletink/simple-otel-logger");

export interface customMetricsOptions {
  description?: string;
  unit?: string;
}

/**
 *  Counts events. Only increase
 * @param name name of the metrics defined in the micro-service
 * @param options it carries optional fields like description & unit of the metric
 * @returns
 */
export function createCounter(name: string, options?: customMetricsOptions) {
  return meter.createCounter(name, options);
}

export function createObservableCounter(
  name: string,
  options?: customMetricsOptions,
) {
  return meter.createObservableCounter(name, options);
}

/**
 * Measures distributions of values.
 * @param name name of the metrics defined in the micro-service
 * @param options it carries optional fields like description & unit of the metric
 * @returns
 */
export function createHistogram(name: string, options?: customMetricsOptions) {
  return meter.createHistogram(name, options);
}

/**
 * Observes values that can increase or decrease.
 * @param name name of the metrics defined in the micro-service
 * @param options it carries optional fields like description & unit of the metric
 * @returns
 */
export function createGauge(name: string, options?: customMetricsOptions) {
  return meter.createGauge(name, options);
}

export function createObservableGauge(
  name: string,
  options?: customMetricsOptions,
) {
  return meter.createObservableGauge(name, options);
}

export function createUpDownCounter(
  name: string,
  options?: customMetricsOptions,
) {
  return meter.createUpDownCounter(name, options);
}

export function createObservableUpDownCounter(
  name: string,
  options?: customMetricsOptions,
) {
  return meter.createObservableUpDownCounter(name, options);
}
