export interface MCPServerConfig {
  id: string;
  name: string;
  command: string;
  args: string[];
  env?: Record<string, string>;
}

export const PRIORITY_MCP_SERVERS: MCPServerConfig[] = [
  {
    id: "google-drive",
    name: "Google Drive",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-google-drive"],
  },
  {
    id: "slack",
    name: "Slack",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-slack"],
  },
  {
    id: "shopify",
    name: "Shopify",
    command: "npx",
    args: ["-y", "@modelcontextprotocol/server-shopify"],
  }
];
