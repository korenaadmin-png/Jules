import { EmployeeEntity, AutonomyLevel } from '../services/employee-types';
import { ToolCall } from '../runtimes/types';
import prisma from './prisma';

export class Gatekeeper {
  static async validateToolCall(employee: EmployeeEntity, call: ToolCall): Promise<{
    allowed: boolean,
    reason: string,
    needsApproval: boolean
  }> {
    // 1. Check if tool is allowed at all
    if (!employee.permissions.allowedTools.includes(call.name)) {
      return { allowed: false, reason: `Tool '${call.name}' not in allowed list`, needsApproval: false };
    }

    // 2. Check for hard-gates
    const isHardGated = employee.permissions.hardGatedTools.includes(call.name);

    // 3. Check autonomy level vs hard-gate
    if (isHardGated || employee.autonomyLevel <= AutonomyLevel.L2_APPROVE) {
      return { allowed: true, reason: isHardGated ? 'Hard-gated action' : 'Approval required for this autonomy level', needsApproval: true };
    }

    // 4. Argument Validation (Schema-based preferred, but here we do safety checks)
    // We block known dangerous shell patterns if the tool name looks like it might execute shell commands
    if (call.name === 'shell' || call.name === 'execute') {
        const command = call.arguments.command || '';
        const dangerousPatterns = [';', '&&', '||', '>', '|', '`', '$(', '\\\n'];
        if (dangerousPatterns.some(p => command.includes(p))) {
            return { allowed: false, reason: 'Security violation: shell metacharacters in command', needsApproval: false };
        }
    }

    return { allowed: true, reason: 'Authorized', needsApproval: false };
  }

  static async logAction(employeeId: string, action: string, tool: string, input: any, output: any, status: string) {
    try {
        await prisma.auditLog.create({
            data: {
              employeeId,
              action,
              tool,
              input: input || {},
              output: output || {},
              status,
            }
          });
    } catch (e) {
        console.error("Failed to log action:", e);
    }
  }
}
