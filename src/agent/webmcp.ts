import { zodToJsonSchema } from 'zod-to-json-schema';
import { descriptions, executeTool, toolSchemas, useAgentState, type ToolName } from './workflow';

// Keep the evolving browser API isolated from application commands. No extension,
// vendor SDK, credential, network bridge, or global store is injected.
export interface BrowserTool {
  name: string;
  description: string;
  inputSchema: object;
  annotations: { readOnlyHint: boolean; untrustedContentHint: boolean; consequentialHint: boolean };
  execute: (input: unknown, options?: { signal?: AbortSignal }) => Promise<unknown>;
}
export interface ModelContext { registerTool: (tool: BrowserTool, options: { signal: AbortSignal }) => Promise<void> | void }
export function browserModelContext(): ModelContext | undefined { return (document as Document & { modelContext?: ModelContext }).modelContext; }
export const readOnlyTools = new Set<ToolName>(['get_context', 'search_priorities', 'preview_priorities', 'export_artifact', 'get_review_queue']);
export async function registerBrowserTools(context: ModelContext, signal: AbortSignal) {
  for (const name of Object.keys(toolSchemas) as ToolName[]) {
    signal.throwIfAborted();
    await context.registerTool({
      name: `vt_${name}`, description: descriptions[name],
      inputSchema: zodToJsonSchema(toolSchemas[name], { $refStrategy: 'none' }),
      annotations: { readOnlyHint: readOnlyTools.has(name), untrustedContentHint: true, consequentialHint: name === 'create_guide' },
      execute: async (input, options) => {
        try {
          signal.throwIfAborted();
          return await executeTool(name, input, options?.signal ? AbortSignal.any([signal, options.signal]) : signal);
        } catch (error) {
          return { error: { code: error instanceof Error && error.name === 'AbortError' ? 'CANCELLED' : 'VALIDATION_OR_STATE_ERROR', message: error instanceof Error ? error.message : 'Tool failed.', recovery: 'Read vt_get_context for current state. Correct the indicated fields; do not retry a changed operation with the same requestId.' } };
        }
      },
    }, { signal });
  }
  if (!signal.aborted) useAgentState.setState({ connection: 'Browser agent connected' });
}
