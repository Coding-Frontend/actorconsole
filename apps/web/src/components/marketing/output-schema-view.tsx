"use client";

import type { ReactNode } from "react";
import { SchemaCodeView } from "@/components/marketing/schema-code-view";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function OutputSchemaView({
  datasetItemSchema,
  outputSchema,
  fallback,
}: {
  datasetItemSchema?: Record<string, unknown> | null;
  outputSchema: unknown;
  fallback: ReactNode;
}) {
  const actorOutput = asRecord(outputSchema);
  if (!datasetItemSchema || Object.keys(datasetItemSchema).length === 0) {
    return actorOutput ? <SchemaCodeView schema={actorOutput} label="Actor output schema" /> : fallback;
  }

  const fields = Object.entries(asRecord(datasetItemSchema.properties) ?? {});
  if (!fields.length && !actorOutput) {
    return <SchemaCodeView schema={datasetItemSchema} label="Dataset item schema" />;
  }

  const required = new Set(Array.isArray(datasetItemSchema.required) ? datasetItemSchema.required : []);

  return (
    <Tabs defaultValue="json">
      <TabsList aria-label="Output schema views">
        <TabsTrigger value="json">Dataset JSON</TabsTrigger>
        {fields.length > 0 && <TabsTrigger value="fields">Fields</TabsTrigger>}
        {actorOutput && <TabsTrigger value="links">Actor output</TabsTrigger>}
      </TabsList>
      <TabsContent value="json">
        <SchemaCodeView schema={datasetItemSchema} label="Dataset item schema" />
      </TabsContent>
      {fields.length > 0 && (
        <TabsContent value="fields">
          <dl className="divide-border border-border divide-y border">
            {fields.map(([name, definition]) => {
              const field = asRecord(definition);
              const type = fieldType(field?.type, field?.items);
              return (
                <div
                  key={name}
                  className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:gap-4"
                >
                  <dt className="text-foreground break-words font-mono text-sm font-semibold">{name}</dt>
                  <dd className="min-w-0 space-y-1 text-sm">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      {type && <span className="text-muted-foreground break-words font-mono">{type}</span>}
                      {required.has(name) && <span className="text-xs font-semibold">Required</span>}
                    </div>
                    {typeof field?.description === "string" && field.description && (
                      <p className="text-muted-foreground break-words">{field.description}</p>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </TabsContent>
      )}
      {actorOutput && (
        <TabsContent value="links">
          <SchemaCodeView schema={actorOutput} label="Actor output schema" />
        </TabsContent>
      )}
    </Tabs>
  );
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function fieldType(type: unknown, items: unknown) {
  if (type === "array") {
    const itemType = asRecord(items)?.type;
    return typeof itemType === "string" ? `${itemType}[]` : type;
  }
  if (typeof type === "string") return type;
  if (Array.isArray(type)) return type.filter((entry) => typeof entry === "string").join(" | ");
  return null;
}
