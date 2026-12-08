"use client";

import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { SchemaCodeView } from "@/components/marketing/schema-code-view";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function ActorSchemaView({
  schema,
  datasetItemSchema,
  label,
  fallback,
}: {
  schema: unknown;
  datasetItemSchema?: Record<string, unknown> | null;
  label: "Input schema" | "Output schema";
  fallback: ReactNode;
}) {
  const declaredSchema = schema && typeof schema === "object" ? schema : null;
  const dataset =
    datasetItemSchema && Object.keys(datasetItemSchema).length ? datasetItemSchema : null;
  const primary = dataset ?? declaredSchema;
  if (!primary) return fallback;

  const isOutput = label === "Output schema";
  const showsOutputLinks = isOutput && !dataset;
  const jsonLabel = dataset
    ? "Dataset item schema"
    : showsOutputLinks
      ? "Actor output schema"
      : label;

  return (
    <Tabs defaultValue="fields">
      <TabsList aria-label={`${label} views`}>
        <TabsTrigger value="fields">Fields</TabsTrigger>
        <TabsTrigger value="json">JSON</TabsTrigger>
        {dataset && declaredSchema && <TabsTrigger value="links">Actor output</TabsTrigger>}
      </TabsList>
      <TabsContent value="fields">
        <SchemaFieldsTable
          schema={asRecord(primary)}
          label={showsOutputLinks ? "Actor output links" : `${label} fields`}
          showsOutputLinks={showsOutputLinks}
        />
      </TabsContent>
      <TabsContent value="json">
        <SchemaCodeView schema={primary} label={jsonLabel} />
      </TabsContent>
      {dataset && declaredSchema && (
        <TabsContent value="links">
          <SchemaCodeView schema={declaredSchema} label="Actor output schema" />
        </TabsContent>
      )}
    </Tabs>
  );
}

function SchemaFieldsTable({
  schema,
  label,
  showsOutputLinks,
}: {
  schema: Record<string, unknown> | null;
  label: string;
  showsOutputLinks: boolean;
}) {
  const fields = Object.entries(asRecord(schema?.properties) ?? {});
  if (!fields.length) {
    return (
      <p className="border border-border bg-muted/20 px-4 py-4 text-sm text-muted-foreground">
        This schema has no named fields. Open JSON to see its definition.
      </p>
    );
  }

  const required = new Set(Array.isArray(schema?.required) ? schema.required : []);

  return (
    <table aria-label={label} className="w-full table-fixed border border-border text-left text-sm">
      <thead className="border-b border-border bg-muted/35 text-muted-foreground">
        <tr>
          <th scope="col" className="w-[45%] px-3 py-2.5 font-medium sm:w-[28%] sm:px-4">
            Field
          </th>
          <th scope="col" className="hidden w-[19%] px-4 py-2.5 font-medium sm:table-cell">
            Type
          </th>
          <th scope="col" className="px-3 py-2.5 font-medium sm:px-4">
            Description
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {fields.map(([name, definition]) => {
          const field = asRecord(definition);
          const title =
            typeof field?.title === "string" && field.title !== name ? field.title : null;
          const description =
            typeof field?.description === "string" ? field.description.trim() : "";
          const template =
            showsOutputLinks && typeof field?.template === "string" ? field.template : null;
          const type = template ? "URL" : fieldType(definition, field);
          const isRequired = required.has(name);
          const typeLabel = <code className="font-mono text-xs text-muted-foreground">{type}</code>;
          return (
            <tr key={name}>
              <th
                scope="row"
                className="px-3 py-3 align-top font-normal [overflow-wrap:anywhere] sm:px-4"
              >
                <code className="font-mono text-[13px] font-semibold text-foreground">{name}</code>
                {title && <p className="mt-1 text-xs text-muted-foreground">{title}</p>}
                <p className="mt-1 sm:hidden">{typeLabel}</p>
                {!showsOutputLinks && (
                  <p
                    className={
                      isRequired
                        ? "mt-1 text-xs font-semibold"
                        : "mt-1 text-xs text-muted-foreground"
                    }
                  >
                    {isRequired ? "Required" : "Optional"}
                  </p>
                )}
              </th>
              <td className="hidden px-4 py-3 align-top [overflow-wrap:anywhere] sm:table-cell">
                {typeLabel}
              </td>
              <td className="px-3 py-3 align-top leading-6 text-muted-foreground [overflow-wrap:anywhere] sm:px-4">
                {description && (
                  <div className="space-y-2 [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-4 [&_ul]:list-disc [&_ul]:pl-4">
                    <ReactMarkdown
                      rehypePlugins={[rehypeRaw, rehypeSanitize]}
                      allowedElements={[
                        "p",
                        "a",
                        "b",
                        "strong",
                        "i",
                        "em",
                        "code",
                        "br",
                        "ol",
                        "ul",
                        "li",
                      ]}
                      unwrapDisallowed
                    >
                      {description}
                    </ReactMarkdown>
                  </div>
                )}
                {template && <code className="block font-mono text-xs leading-5">{template}</code>}
                {!description && !template && "—"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function fieldType(definition: unknown, field: Record<string, unknown> | null) {
  if (typeof definition === "boolean") return definition ? "any" : "never";
  const type = field?.type;
  const types =
    typeof type === "string"
      ? [type]
      : Array.isArray(type)
        ? type.filter((item) => typeof item === "string")
        : [];
  const itemType = asRecord(field?.items)?.type;
  return (
    types
      .map((item) => (item === "array" && typeof itemType === "string" ? `${itemType}[]` : item))
      .join(" | ") || "—"
  );
}
