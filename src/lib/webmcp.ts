type WebMcpTextContent = {
  type: "text";
  text: string;
};

type WebMcpToolResult = {
  content: WebMcpTextContent[];
};

type WebMcpJsonSchemaProperty = {
  type: "string" | "number" | "boolean";
  description: string;
  enum?: readonly string[];
};

type WebMcpToolDefinition<TInput extends Record<string, unknown> = Record<string, unknown>> = {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, WebMcpJsonSchemaProperty>;
    required?: readonly string[];
  };
  execute: (input: TInput) => Promise<WebMcpToolResult> | WebMcpToolResult;
};

type DocumentModelContext = {
  registerTool: <TInput extends Record<string, unknown>>(
    tool: WebMcpToolDefinition<TInput>,
    options?: { signal?: AbortSignal },
  ) => Promise<void> | void;
};

type DocumentWithModelContext = Document & {
  modelContext?: DocumentModelContext;
};

/**
 * Registers client-side WebMCP tools when the browser exposes `document.modelContext`.
 * Returns a cleanup callback that aborts tool registrations on unmount.
 */
export const registerWebMcpTools = (
  tools: readonly WebMcpToolDefinition[],
): (() => void) | undefined => {
  if (typeof document === "undefined") {
    return;
  }

  const modelContext = (document as DocumentWithModelContext).modelContext;
  if (!modelContext || typeof modelContext.registerTool !== "function") {
    return;
  }

  const controller = new AbortController();

  for (const tool of tools) {
    try {
      void Promise.resolve(modelContext.registerTool(tool, { signal: controller.signal })).catch(
        () => undefined,
      );
    } catch {
      // ignore unsupported browser flag states
    }
  }

  return () => {
    controller.abort();
  };
};
