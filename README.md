# simple-otel-logger

A lightweight structured logging, distributed tracing, and metrics utility for Node.js microservices using OpenTelemetry.

`simple-otel-logger` provides a reusable observability layer for Node.js
microservices.

It supports: - Structured application logging - HTTP request and
response logging - Trace and span correlation - Distributed tracing -
Automatic telemetry initialization - System and process metrics -
Node.js runtime metrics - Custom application metrics - Selective metric
value logging - OTLP export for traces, metrics, and logs - Configurable
Resource attributes

The goal is to provide a simple and extensible observability layer
for: - Microservices - Distributed systems - Application performance
monitoring - Production debugging

## It provides:
- Structured logging

- HTTP request/response logging middleware

- Automatic trace and span correlation

- Distributed tracing (Jaeger-compatible)

- Automatic telemetry initialization

## Features

-   Structured JSON logging
-   HTTP request and response logging middleware
-   Automatic trace and span correlation
-   Distributed tracing
-   Automatic OpenTelemetry initialization
-   OTLP exporter support for traces, metrics, and logs
-   Default system and process metrics
-   Custom application metrics
-   Selective metric value logging
-   Configurable Resource attributes
-   Environment-based and programmatic configuration

## Prerequisites
### Before using this library, make sure your environment meets the following requirements.

The following environment variables must be set before initializing telemetry. 

```
OTEL_SERVICE_NAME=your-service-name
OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=http://localhost:4318/v1/traces   
OTEL_EXPORTER_OTLP_METRICS_ENDPOINT=http://localhost:4318/v1/metrics 
OTEL_EXPORTER_OTLP_LOGS_ENDPOINT=http://localhost:4318/v1/logs        
NODE_ENV=development
# in ms so 1000 means 1s
OTEL_METRICS_EXPORT_INTERVAL= 1000
# true means metrics would come in the logs
OTEL_METRICS_LOGGING= true/false
OTEL_METRICS_LOGGING_NAMES = the name of the metrics which would come into the logs
```
`Note`: If endpoints are not set, the auto-initializer (/auto) will throw an error and prevent your server from starting.
## Installation
```bash
npm install git+https://github.com/DropletInk/simple-otel-logger.git
```
## ⚙️ Environment Configuration
```.env
Create a .env file in your service:

OTEL_SERVICE_NAME=auth-service || or what will be your service name

# Traces - if you want to see the trace details configure the env variable name with "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT" and initailize the URL like -

OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=http://localhost:4318/v1/traces

# Metrics - if you want to see the metrices configure the env variable name with "OTEL_EXPORTER_OTLP_METRICS_ENDPOINT" and initailize the URL like -

OTEL_EXPORTER_OTLP_METRICS_ENDPOINT=http://localhost:4318/v1/metrics

# Logs - if you want to see the logs configure the env variable name with "OTEL_EXPORTER_OTLP_LOGS_ENDPOINT" and initailize the URL like -

OTEL_EXPORTER_OTLP_LOGS_ENDPOINT=http://localhost:4318/v1/logs

NODE_ENV=production || or what will be your current environment
# in ms so 1000 means 1s
OTEL_METRICS_EXPORT_INTERVAL= 1000
# true means metrics would come in the logs
OTEL_METRICS_LOGGING= true/false
OTEL_METRICS_LOGGING_NAMES = the name of the metrics which would come into the logs
```

## Observability overview

  Telemetry   Purpose                                      Example backend
  ----------- -------------------------------------------- -----------------
  Logs        Record application events                    Loki
  Traces      Follow requests across services              Jaeger
  Metrics     Measure resource and application behaviour   Prometheus

The library uses OpenTelemetry APIs and OTLP exporters to send telemetry
to configured endpoints.

## Observability Stack
### This library uses OpenTelemetry (OTLP), so it works with:
🔹 if you want watch trace details you can use backend like 

- Jaeger
### run this comman in your terminal
```bash
docker run -d --name jaeger \
  -p 16686:16686 \
  -p 4318:4318 \
  jaegertracing/all-in-one:latest
```
### You view traces here
```bash
http://localhost:16686
```

🔹  if you want watch metrices you can use backend like 
- Prometheus

### run this comman in your terminal
```bash
docker run -d --name prometheus \
  -p 9090:9090 \
  prom/prometheus
```
### You view metrices here
```bash
http://localhost:9090
```
🔹 Logs
- Loki

### 1. Run Loki (log storage)
```bash
docker run -d --name loki \
  -p 3100:3100 \
  grafana/loki:latest
```
### Loki runs on:
```bash
http://localhost:3100
```
### 2. Run Grafana (UI to see logs)
```bash
docker run -d --name grafana \
  -p 3000:3000 \
  grafana/grafana
  ```
### Open:
```bash
http://localhost:3000
```

## Enable Telemetry Automatically

### Import the module before import express and starting your server.
```typescript
import "@dropletink/simple-otel-logger/auto"
```

This will:

- Initialize OpenTelemetry

- Configure exporters

- Enable auto-instrumentation (HTTP, DB, etc.)
## Basic ConsoleLogger Example
```typescript
import { ConsoleLogger } from "@dropletink/simple-otel-logger"

const logger = new ConsoleLogger({
  base: {
    service: "auth-service"
  }
})

const data = "my data"

logger.info("Application started",{data})
// logger.error("Application error",{data})
// logger.warn("Application warning",{data})
// logger.debug("Application debug",{data})

```

## Example output:
```json
{
  "service": "auth-service",
  "level": "info",
  "message": "Application started",
  "timestamp": "2026-03-13T10:00:00Z",
  "traceId": "f2b8c7...",
  "spanId": "1d9a2c...",
  "data": {"key":"value",...}
}
```
## OtelLogger example
```typescript
import "@dropletink/simple-otel-logger/auto"
import { OtelLogger } from "@dropletink/simple-otel-logger"

const logger = new OtelLogger({
  base: { service: "auth-service" }
})

logger.info("user_login", {
  userId: "123",
  email: "user@email.com",
  eventName: "User.login"
})
```
## Example output
```json
{
  resource: {
    attributes: {
      'service.name': 'auth-service',
      'deployment.environment': 'development'
    }
  },
  instrumentationScope: {
    name: 'simple-otel-logger',
    version: '1.0.0',
    schemaUrl: undefined
  },
  timestamp: 1774506142377000,
  traceId: '1d644d5738990e0cc6735bc709a3e3ee',
  spanId: '217215648a04304a',
  traceFlags: 1,
  severityText: 'INFO',
  severityNumber: 9,
  eventName: 'User.login',
  body: 'login_success',
  attributes: {   
    userId: "123",
    email: "user@email.com"
   }
}
```
## HTTP Request Logging Middleware

### The library provides middleware to log HTTP requests and responses.

### Example:
```typescript
import express from "express"
import {
  ConsoleLogger,
  createHttpLoggerMiddleware
} from "@dropletink/simple-otel-logger"

const logger = new ConsoleLogger({
  base: { service: "api-server" }
})

const app = express()

app.use(
  createHttpLoggerMiddleware(logger, {
    environment: "production",

    getUserId: (req) => req.headers["x-user-id"],

    requestData: (req) => ({
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.headers["user-agent"]
    }),

    responseData: (req, res, duration) => ({
      method: req.method,
      url: req.originalUrl,
      handler: req.route?.stack?.at(-1)?.name,
      statusCode: res.statusCode,
      durationMs: duration
    })
  })
)

app.listen(3000)
```

## Example Logs

### Request log:
```json
{
  "message": "HTTP request received",
  "method": "GET",
  "url": "/users",
  "ip": "127.0.0.1"
}
```
### Response log:

```json
{
  "message": "HTTP response sent",
  "method": "GET",
  "url": "/users",
  "handler": "login"
  "statusCode": 200,
  "durationMs": 34,
}
```
## Custom Spans (Tracing)
### Create custom spans for business logic:
```typescript
import { withSpan } from "@dropletink/simple-otel-logger"

await withSpan("Save user data", async () => { 
  // your logic here 
})
```

## Logger Types

### The library currently supports two logger implementations.

## ConsoleLogger

### Logs structured JSON using the Node console.
```typescript
import { ConsoleLogger } from "@dropletink/simple-otel-logger"

const logger = new ConsoleLogger({
  base: {
    service: "auth-service"
  }
})
```

## PinoLogger

### High-performance structured logging using Pino.
```typescript
import { PinoLogger } from "@dropletink/simple-otel-logger"

const logger = new PinoLogger({
  serviceName: "auth-service"
})
```
## OtelLogger
### opentelemetry logging with best logging structure
```typescript
const logger = new OtelLogger({
  base: { service: "auth-service" }
})

logger.info("user_login", {
  userId: "123",
  email: "user@email.com",
  eventName: "User.login"
})
```
## Provide a simple, extensible observability layer for:

- Microservices

- Distributed systems

- Production-grade debugging

# 1. Telemetry initialization

The library supports two ways to initialize telemetry:

1.  Automatic initialization using the `/auto` entry point.
2.  Manual initialization using `initTelemetry()`.

Choose the approach that fits your microservice. Generally, do not
initialize telemetry twice in the same service.

## 1.1 Automatic initialization

Import the automatic initializer before importing Express or starting
your server.

``` typescript
import "@dropletink/simple-otel-logger/auto";

import express from "express";

const app = express();

// Application setup

app.listen(3000);
```

The automatic initializer: - Loads environment variables using
`dotenv`. - Reads the service name and exporter endpoints. - Initializes
OpenTelemetry. - Configures trace, metric, and log exporters. - Enables
Node.js auto-instrumentation. - Starts default metrics collection.

The service name, endpoints, and metric export interval can be
configured through environment variables.

## 1.2 Manual initialization

You can also initialize telemetry directly.

``` typescript
import { initTelemetry } from "@dropletink/simple-otel-logger";

initTelemetry({
  serviceName: "auth-service",
  environment: "development",
  exporterUrl: "http://localhost:4318/v1/traces",
  metricsExporterUrl: "http://localhost:4318/v1/metrics",
  logsExporterUrl: "http://localhost:4318/v1/logs",
  metricsExportIntervalinMS: 5000,
});
```

The configuration properties are optional. When omitted, the library
resolves corresponding values from environment variables or defaults,
where applicable.

### Configuration options

  -----------------------------------------------------------------------
  Property                            Description
  ----------------------------------- -----------------------------------
  `serviceName`                       Name of the microservice

  `environment`                       Deployment environment

  `exporterUrl`                       OTLP trace exporter endpoint

  `metricsExporterUrl`                OTLP metrics exporter endpoint

  `logsExporterUrl`                   OTLP logs exporter endpoint

  `metricsExportIntervalinMS`         Metrics export interval in
                                      milliseconds

  `resourceAttributes`                Additional attributes attached to
                                      the telemetry Resource

  `metricsLogging`                    Configuration for logging selected
                                      metric values
  -----------------------------------------------------------------------

### Resource attributes

You can attach additional attributes to the telemetry Resource. These
attributes identify the service and its environment and are associated
with telemetry produced by the SDK.

``` typescript
import { initTelemetry } from "@dropletink/simple-otel-logger";

initTelemetry({
  resourceAttributes: {
    projectId: "project-123",
    region: "ap-south-1",
  },
});
```

The library also sets standard Resource attributes such as: -
`service.name` - `deployment.environment`

# 2. Metrics

The library supports two categories of metrics:

1.  Default metrics
2.  Custom metrics

Both are collected by OpenTelemetry and exported through the configured
OTLP metrics endpoint.

## 2.1 Default metrics

Default metrics are collected automatically when telemetry is
initialized.

The implementation uses `HostMetrics` and additional Node.js observable
gauges.

### System and process metrics

The configured metric groups include:

  Metric group       What it measures
  ------------------ -------------------------------
  `system.cpu`       CPU activity of the system
  `system.memory`    System memory usage
  `system.network`   System network activity
  `process.cpu`      CPU usage/time of the process
  `process.memory`   Memory usage of the process

### Additional Node.js metrics

The library also registers these observable gauges:

  --------------------------------------------------------------------------------------------
  Metric name                                  Description             Unit
  -------------------------------------------- ----------------------- -----------------------
  `process.runtime.nodejs.memory.heap.used`    Memory currently used   Bytes (`By`)
                                               by the Node.js heap     

  `process.runtime.nodejs.memory.heap.total`   Total memory allocated  Bytes (`By`)
                                               for the Node.js heap    

  `process.runtime.nodejs.memory.external`     Memory used by external Bytes (`By`)
                                               objects associated with 
                                               JavaScript objects      

  `process.uptime`                             Time since the Node.js  Seconds (`s`)
                                               process started         
  --------------------------------------------------------------------------------------------

These metrics are collected automatically. Microservices do not need to
register them individually.

## 2.2 Custom metrics

A microservice can create its own metrics to measure
application-specific behaviour.

Examples include: - Number of HTTP requests - Number of active users -
Number of jobs in a queue - Request processing duration - Number of
failed operations

Import the metric functions:

``` typescript
import {
  createCounter,
  createObservableCounter,
  createUpDownCounter,
  createObservableUpDownCounter,
  createGauge,
  createObservableGauge,
  createHistogram,
} from "@dropletink/simple-otel-logger";
```

Each function accepts a metric name and optional `description` and
`unit` options. It returns the corresponding OpenTelemetry instrument,
which exposes its native methods.

## 2.3 Counter

A Counter records values that only increase.

Use it for total HTTP requests, successful logins, failed operations, or
messages processed.

``` typescript
import { createCounter } from "@dropletink/simple-otel-logger";

const requestCounter = createCounter("http_requests_total", {
  description: "Total number of HTTP requests",
  unit: "{request}",
});

requestCounter.add(1);
requestCounter.add(5);
```

A Counter cannot be decreased.

## 2.4 Observable Counter

An Observable Counter reports a value that only increases. Instead of
calling `add()` for every event, register a callback that reports the
current cumulative value when OpenTelemetry collects metrics.

``` typescript
import { createObservableCounter } from "@dropletink/simple-otel-logger";

let totalMessagesProcessed = 0;

const messagesCounter = createObservableCounter("messages_processed_total", {
  description: "Total number of processed messages",
});

messagesCounter.addCallback((result) => {
  result.observe(totalMessagesProcessed);
});

// Update this variable when messages are processed.
totalMessagesProcessed += 10;
```

Use it when the application already maintains a cumulative value
elsewhere.

## 2.5 UpDownCounter

An UpDownCounter can increase and decrease. It is useful for active
requests, active connections, and running background jobs.

``` typescript
import { createUpDownCounter } from "@dropletink/simple-otel-logger";

const activeRequests = createUpDownCounter("active_requests", {
  description: "Number of currently active requests",
});

activeRequests.add(1);  // A request starts.
activeRequests.add(-1); // A request finishes.
```

## 2.6 Observable UpDownCounter

An Observable UpDownCounter reports a value that can increase or
decrease.

``` typescript
import { createObservableUpDownCounter } from "@dropletink/simple-otel-logger";

let queueSize = 0;

const queueCounter = createObservableUpDownCounter("queue_size", {
  description: "Current number of messages in the queue",
});

queueCounter.addCallback((result) => {
  result.observe(queueSize);
});

queueSize += 5;
queueSize -= 2;
```

The callback reports the current value whenever metrics are collected.

## 2.7 Gauge

A Gauge records measurements that can increase or decrease, where the
current value matters.

``` typescript
import { createGauge } from "@dropletink/simple-otel-logger";

const temperature = createGauge("server_room_temperature", {
  description: "Current server room temperature",
  unit: "Cel",
});

temperature.record(25);
temperature.record(27);
temperature.record(24);
```

## 2.8 Observable Gauge

An Observable Gauge reports the current value through a callback.

``` typescript
import { createObservableGauge } from "@dropletink/simple-otel-logger";

const memoryGauge = createObservableGauge("application_memory_usage", {
  description: "Current application memory usage",
  unit: "By",
});

memoryGauge.addCallback((result) => {
  result.observe(process.memoryUsage().heapUsed);
});
```

This is useful when a value can be read directly from the application or
system.

## 2.9 Histogram

A Histogram records a series of measurements. It is useful for
understanding the distribution of values rather than only their current
value or total.

Examples include HTTP request duration, database query duration, file
processing duration, and message processing duration.

``` typescript
import { createHistogram } from "@dropletink/simple-otel-logger";

const requestDuration = createHistogram("http_request_duration", {
  description: "HTTP request processing duration",
  unit: "ms",
});

requestDuration.record(25);
requestDuration.record(42);
requestDuration.record(80);
```

A compatible metrics backend can use histogram data to calculate
distribution-related results, such as percentiles.

# 3. How metrics are collected and exported

The metric pipeline is structured as follows:

``` text
Microservice
    |
    |-- Default metrics
    |
    |-- Custom metrics
    |
    v
OpenTelemetry Meter Provider
    |
    v
PeriodicExportingMetricReader
    |
    v
MetricLoggingExporter
    |
    |-----------------------------|
    |                             |
    v                             v
Structured metric logging     OTLPMetricExporter
                                  |
                                  v
                           Metrics backend
```

### Components

**HostMetrics**

Collects system and process metrics.

**Meter**

Provides the API for creating metric instruments.

**PeriodicExportingMetricReader**

Periodically collects metric measurements and triggers export.

**MetricLoggingExporter**

Wraps the actual metrics exporter. It: 1. Receives collected metric
data. 2. Checks the configured metric names. 3. Extracts selected metric
values and data-point attributes. 4. Logs selected values using
`OtelLogger`. 5. Forwards the original metric data to the underlying
exporter.

**OTLPMetricExporter**

Encodes and sends metrics through OTLP HTTP.

### Export interval

The export interval controls how frequently the reader collects and
exports metrics.

``` env
OTEL_METRICS_EXPORT_INTERVAL=5000
```

This configures an export interval of 5 seconds. It is separate from the
scrape interval configured in Prometheus.

# 4. Selective metric logging

The library supports logging selected metric values in addition to
exporting metrics through OTLP.

Metric logging is disabled by default.

## 4.1 Environment-based configuration

Add these variables to your microservice's `.env` file:

``` env
OTEL_METRICS_LOGGING=true
OTEL_METRICS_LOGGING_NAMES=http_requests_total,active_requests,http_request_duration
```

  -----------------------------------------------------------------------
  Environment variable                Purpose
  ----------------------------------- -----------------------------------
  `OTEL_METRICS_LOGGING`              Enables or disables metric logging

  `OTEL_METRICS_LOGGING_NAMES`        Comma-separated list of metric
                                      names to log
  -----------------------------------------------------------------------

Only selected metric names are logged. Names must match the names
registered by metric instruments.

If metric logging is disabled, metric values are not written to
structured logs. Metrics can still be exported to the configured OTLP
metrics endpoint.

## 4.2 Manual configuration

You can also configure metric names through `initTelemetry()`.

``` typescript
import { initTelemetry } from "@dropletink/simple-otel-logger";

initTelemetry({
  metricsLogging: {
    metricNames: [
      "http_requests_total",
      "active_requests",
      "http_request_duration",
    ],
  },
});
```

This lets a microservice select metric names through code rather than
relying only on environment variables.

The intended configuration behaviour is for explicit configuration to
take priority over environment variables. Confirm the final precedence
and explicit-disable behaviour against the implementation during
verification.

## 4.3 Example structured metric log

Suppose a microservice registers this Counter:

``` typescript
const requestCounter = createCounter("http_requests_total");

requestCounter.add(1);
```

And configures:

``` env
OTEL_METRICS_LOGGING=true
OTEL_METRICS_LOGGING_NAMES=http_requests_total
```

The metric logging exporter selects that metric and writes its collected
data through `OtelLogger`.

The log record contains the metric name and its data-point information,
including attributes and value. The exact serialized output depends on
the configured log exporter.

## 4.4 Histogram logging

Histogram and exponential histogram data points are excluded from
structured metric logging in the current implementation.

They are still forwarded to the OTLP metrics exporter. This means
histograms can continue to be used in a compatible metrics backend
without writing histogram values into structured logs.

# 5. CPU usage and Prometheus

The library collects process CPU metrics through the `process.cpu`
metric group.

CPU time is a cumulative measurement. CPU usage over a time window can
be calculated from the change in CPU time divided by elapsed wall-clock
time.

Conceptually:

``` text
CPU usage (%) = (CPU time / Wall time) * 100
```

Prometheus provides functions such as `rate()` to calculate the rate of
change of cumulative metrics.

Once the exact exported CPU-time metric name and unit are confirmed, a
PromQL query can use:

``` promql
rate(<process_cpu_time_metric>[1m]) * 100
```

This expresses usage as a percentage of one CPU core. A process using
multiple cores can exceed 100%.

The exact metric name should be checked in the metrics backend before
using this query.

The library keeps OpenTelemetry's default aggregation behaviour. Custom
aggregation configuration is not exposed; Prometheus can be used for
querying and aggregating exported metrics.