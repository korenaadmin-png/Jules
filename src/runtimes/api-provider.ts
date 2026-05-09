import { RuntimeProvider, RuntimeResponse } from './types';
import axios from 'axios';

export class APIRuntimeProvider implements RuntimeProvider {
  constructor(
    public name: string,
    private endpoint: string,
    private apiKey: string,
    private model: string
  ) {}

  async execute(prompt: string, context: any): Promise<RuntimeResponse> {
    try {
      const response = await axios.post(
        this.endpoint,
        {
          model: this.model,
          messages: [{ role: 'user', content: prompt }],
          // Include tool definitions if present in context
          tools: context.tools,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const choice = response.data.choices[0];
      return {
        content: choice.message.content || '',
        toolCalls: choice.message.tool_calls,
        usage: response.data.usage,
      };
    } catch (error: any) {
      throw new Error(`API Runtime failed: ${error.message}`);
    }
  }
}
