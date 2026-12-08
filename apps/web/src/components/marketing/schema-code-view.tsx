"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { json } from "@codemirror/lang-json";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { Braces, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const CodeMirror = dynamic(() => import("@uiw/react-codemirror"), {
  ssr: false,
  loading: () => <p className="text-muted-foreground px-4 py-3 text-sm" role="status">Loading JSON…</p>,
});

const actorConsoleEditorTheme = EditorView.theme({
  "&": {
    backgroundColor: "hsl(var(--card))",
    color: "hsl(var(--foreground))",
    fontSize: "0.875rem",
  },
  ".cm-scroller": { fontFamily: "inherit", lineHeight: "1.6" },
  ".cm-content": { padding: "10px 0" },
  ".cm-line": { padding: "0 12px" },
  ".cm-gutters": {
    backgroundColor: "hsl(var(--muted))",
    color: "hsl(var(--muted-foreground))",
    borderRight: "1px solid hsl(var(--border))",
    fontVariantNumeric: "tabular-nums",
  },
  ".cm-activeLine, .cm-activeLineGutter": {
    backgroundColor: "color-mix(in srgb, var(--color-signal-blue) 9%, transparent)",
  },
  ".cm-selectionBackground, ::selection": {
    backgroundColor: "color-mix(in srgb, var(--color-signal-blue) 28%, transparent) !important",
  },
  ".cm-foldPlaceholder": {
    backgroundColor: "hsl(var(--muted))",
    borderColor: "hsl(var(--border))",
    color: "hsl(var(--muted-foreground))",
  },
  "&.cm-focused": { outline: "2px solid hsl(var(--ring))", outlineOffset: "-2px" },
});

const schemaExtensions = [
  json(),
  EditorView.lineWrapping,
  syntaxHighlighting(
    HighlightStyle.define([
      { tag: tags.propertyName, color: "light-dark(#264a99, #a9c5ff)" },
      { tag: tags.string, color: "light-dark(#24613a, #9edcb3)" },
      { tag: [tags.number, tags.bool, tags.null], color: "light-dark(#914213, #ffc09a)" },
      { tag: tags.punctuation, color: "hsl(var(--muted-foreground))" },
    ]),
  ),
];

export function SchemaCodeView({ schema, label }: { schema: object; label: string }) {
  const value = JSON.stringify(schema, null, 2);
  const extensions = useMemo(
    () => [
      ...schemaExtensions,
      EditorView.contentAttributes.of({ tabindex: "0", "aria-label": `${label} JSON` }),
    ],
    [label],
  );

  return (
    <section className="border-border min-w-0 overflow-hidden border" aria-label={label}>
      <div className="border-border bg-muted/35 flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 sm:px-4">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Braces aria-hidden="true" className="text-signal-orange size-4 shrink-0" />
          {label}
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-11 px-3 sm:h-9"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
              toast.success("Schema copied");
            } catch {
              toast.error("Could not copy JSON");
            }
          }}
        >
          <Copy aria-hidden="true" className="h-3.5 w-3.5" />
          Copy JSON
        </Button>
      </div>
      <CodeMirror
        className="font-mono"
        value={value}
        maxHeight="min(36rem, 65vh)"
        theme={actorConsoleEditorTheme}
        readOnly
        editable={false}
        indentWithTab={false}
        extensions={extensions}
        basicSetup={{
          autocompletion: false,
          bracketMatching: true,
          closeBrackets: false,
          foldGutter: true,
          highlightActiveLine: true,
          highlightActiveLineGutter: true,
          lineNumbers: true,
          searchKeymap: true,
          syntaxHighlighting: false,
        }}
      />
    </section>
  );
}
