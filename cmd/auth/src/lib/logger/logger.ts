import { NodeSDK } from "@opentelemetry/sdk-node";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import {
  BatchLogRecordProcessor,
  ConsoleLogRecordExporter,
  SimpleLogRecordProcessor,
} from "@opentelemetry/sdk-logs";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { env } from "../../env.js";
import { logs } from "@opentelemetry/api";

const ServiceName = "templ-auth";
export const loggerSdk = new NodeSDK({
  resource: resourceFromAttributes({
    "service.name": ServiceName,
  }),

  // Only export traces when explicitly configured.
  spanProcessors: process.env.OTEL_TRACES_EXPORTER ? undefined : [],
  logRecordProcessors: [
    env.APP_ENV !== "development"
      ? new BatchLogRecordProcessor({
          exporter: new OTLPLogExporter({
            url: "https://us.i.posthog.com/i/v1/logs",
            headers: {
              Authorization: `Bearer ${env.POSTHOG_TOKEN}`,
            },
          }),
        })
      : new SimpleLogRecordProcessor({
          exporter: new ConsoleLogRecordExporter(),
        }),
  ],
});

export const logger = logs.getLogger(`${ServiceName}-logger`);
