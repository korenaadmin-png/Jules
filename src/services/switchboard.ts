import { Orchestrator } from './orchestrator';
import { EmployeeEntity } from './employee-types';
import prisma from '../lib/prisma';

export class Switchboard {
  private employees: Map<string, EmployeeEntity> = new Map();
  private orchestrator?: Orchestrator;

  setOrchestrator(orchestrator: Orchestrator) {
    this.orchestrator = orchestrator;
  }

  async registerEmployee(employee: EmployeeEntity) {
    this.employees.set(employee.id, employee);
  }

  async delegate(fromId: string, toId: string, task: string): Promise<string> {
    if (!this.orchestrator) throw new Error("Orchestrator not set in Switchboard");

    const target = this.employees.get(toId);
    if (!target) throw new Error(`Employee ${toId} not found`);

    // Log the delegation
    await prisma.auditLog.create({
        data: {
            employeeId: fromId,
            action: 'DELEGATE',
            tool: 'switchboard',
            input: { targetId: toId, task },
            status: 'SUCCESS'
        }
    });

    return await this.orchestrator.processTask(target, `[DELEGATED TASK from ${fromId}]: ${task}`);
  }

  async consult(fromId: string, toId: string, question: string): Promise<string> {
    return this.delegate(fromId, toId, `Please advise on: ${question}`);
  }

  getEmployeeList() {
    return Array.from(this.employees.values()).map(e => ({ id: e.id, name: e.name, role: e.role }));
  }
}
