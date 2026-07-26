export type Provider = "ollama" | "google";

export interface ToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
  /** Google's thinking models require echoing this back on replay — ignored by Ollama. */
  thoughtSignature?: string;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  toolCallId?: string;
  toolName?: string;
  toolCalls?: ToolCall[];
}

export interface ToolParam {
  type: "string" | "number" | "boolean";
  description?: string;
}

export interface ToolSchema {
  name: string;
  description: string;
  properties: Record<string, ToolParam>;
  required: string[];
}

export interface ChatResult {
  content: string;
  thinking?: string;
  toolCalls: ToolCall[];
}

export interface ChatOptions {
  tools?: ToolSchema[];
  jsonMode?: boolean;
  mediaBase64?: string[];
  mediaMimeType?: string;
}
