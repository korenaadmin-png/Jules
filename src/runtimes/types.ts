export interface RuntimeResponse {
  content: string;
  toolCalls?: ToolCall[];
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, any>;
}

export interface RuntimeProvider {
  name: string;
  execute(prompt: string, context: any): Promise<RuntimeResponse>;
}

export enum RuntimeTier {
  SUBSCRIPTION = 1,
  API = 2,
  LOCAL = 3,
}

export interface RuntimeConfig {
  preferredTier: RuntimeTier;
  overrides?: Record<string, string>;
}
