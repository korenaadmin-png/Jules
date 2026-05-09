import { MCPManager } from './mcp-manager';
import { EmployeeEntity } from './employee-types';
import { RuntimeRouter } from '../runtimes/router';
import { ToolCall, RuntimeResponse } from '../runtimes/types';
import { Gatekeeper } from '../lib/gatekeeper';

export class Orchestrator {
  private MAX_ITERATIONS = 5;

  constructor(
    private runtimeRouter: RuntimeRouter,
    private mcpManager: MCPManager
  ) {}

  async processTask(employee: EmployeeEntity, userPrompt: string): Promise<string> {
    // 1. Gather tool definitions from connected MCP servers
    const availableTools = [];
    // This would ideally be cached and filtered by employee permissions
    // for now we just pass names in context as before, but fix routing

    let currentPrompt = this.assembleContext(employee, userPrompt);
    let iteration = 0;

    while (iteration < this.MAX_ITERATIONS) {
      iteration++;

      const response = await this.runtimeRouter.execute(
        currentPrompt,
        employee.runtimeConfig,
        { tools: employee.permissions.allowedTools }
      );

      if (response.usage) {
          await this.trackCost(employee.id, response);
      }

      if (!response.toolCalls || response.toolCalls.length === 0) {
        return response.content;
      }

      const toolResults = await this.handleToolCalls(employee, response.toolCalls);

      currentPrompt += `\nAssistant: ${response.content}\nTool Results: ${toolResults}\n`;

      if (toolResults.includes('[PENDING APPROVAL]')) {
          return `I have pended some actions for your approval:\n${toolResults}`;
      }
    }

    return "Max iterations reached without a final answer.";
  }

  private async trackCost(employeeId: string, response: RuntimeResponse) {
    await Gatekeeper.logAction(employeeId, 'LLM_GENERATE', 'router', null, { usage: response.usage }, 'SUCCESS');
  }

  private assembleContext(employee: EmployeeEntity, userPrompt: string): string {
    return `You are ${employee.name}, the ${employee.role}.
Persona: ${employee.persona}
Autonomy Level: ${employee.autonomyLevel}
Allowed Tools: ${employee.permissions.allowedTools.join(', ')}

User: ${userPrompt}
`;
  }

  private async handleToolCalls(employee: EmployeeEntity, toolCalls: ToolCall[]): Promise<string> {
    let results = [];

    for (const call of toolCalls) {
      const validation = await Gatekeeper.validateToolCall(employee, call);

      if (!validation.allowed) {
        await Gatekeeper.logAction(employee.id, 'TOOL_DENIED', call.name, call.arguments, { reason: validation.reason }, 'FAILURE');
        results.push(`[DENIED] ${call.name}: ${validation.reason}`);
        continue;
      }

      if (validation.needsApproval) {
        await Gatekeeper.logAction(employee.id, 'TOOL_PENDING', call.name, call.arguments, null, 'PENDING_APPROVAL');
        results.push(`[PENDING APPROVAL] ${call.name}(${JSON.stringify(call.arguments)})`);
      } else {
        try {
          // Dynamic routing: find the server that has this tool
          const serverId = await this.mcpManager.findServerForTool(call.name);
          if (!serverId) {
              throw new Error(`No MCP server found for tool: ${call.name}`);
          }

          const mcpResult = await this.mcpManager.callTool(serverId, call.name, call.arguments);
          await Gatekeeper.logAction(employee.id, 'TOOL_EXECUTE', call.name, call.arguments, mcpResult, 'SUCCESS');
          results.push(`[SUCCESS] ${call.name}: ${JSON.stringify(mcpResult)}`);
        } catch (error: any) {
          await Gatekeeper.logAction(employee.id, 'TOOL_ERROR', call.name, call.arguments, { error: error.message }, 'FAILURE');
          results.push(`[ERROR] ${call.name}: ${error.message}`);
        }
      }
    }

    return results.join('\n');
  }
}
