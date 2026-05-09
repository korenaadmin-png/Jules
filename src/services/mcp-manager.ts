import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { MCPServerConfig } from "./mcp-config";

export class MCPManager {
  private clients: Map<string, Client> = new Map();

  async connectToServer(config: MCPServerConfig) {
    // Filter out undefined values from process.env to satisfy TypeScript
    const env: Record<string, string> = {};
    for (const key in process.env) {
        const val = process.env[key];
        if (typeof val === 'string') {
            env[key] = val;
        }
    }

    if (config.env) {
        Object.assign(env, config.env);
    }

    const transport = new StdioClientTransport({
      command: config.command,
      args: config.args,
      env
    });

    const client = new Client(
      {
        name: "AI-Employee-Platform",
        version: "1.0.0",
      },
      {
        capabilities: {},
      }
    );

    try {
        await client.connect(transport);
        this.clients.set(config.id, client);
        console.log(`Connected to MCP server: ${config.name} (${config.id})`);
        return client;
    } catch (error) {
        console.error(`Failed to connect to MCP server ${config.name}:`, error);
        throw error;
    }
  }

  async listTools(serverId: string) {
    const client = this.clients.get(serverId);
    if (!client) throw new Error(`MCP Server ${serverId} not found`);
    return await client.listTools();
  }

  async callTool(serverId: string, toolName: string, args: any) {
    const client = this.clients.get(serverId);
    if (!client) throw new Error(`MCP Server ${serverId} not found`);
    return await client.callTool({
      name: toolName,
      arguments: args,
    });
  }

  async findServerForTool(toolName: string): Promise<string | null> {
      for (const [id, client] of this.clients.entries()) {
          const tools = await client.listTools();
          if (tools.tools.some(t => t.name === toolName)) {
              return id;
          }
      }
      return null;
  }
}
