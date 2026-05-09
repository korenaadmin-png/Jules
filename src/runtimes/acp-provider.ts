import { RuntimeProvider, RuntimeResponse } from './types';
import { spawn } from 'child_process';

export class ACPRuntimeProvider implements RuntimeProvider {
  constructor(public name: string, private command: string, private args: string[] = []) {}

  async execute(prompt: string, context: any): Promise<RuntimeResponse> {
    return new Promise((resolve, reject) => {
      // Use spawn with argument array to avoid shell injection
      // Using ACP-like interface: passing prompt via stdin or specific flags
      const child = spawn(this.command, [...this.args, '--prompt', prompt]);

      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`ACP Runtime ${this.name} exited with code ${code}: ${stderr}`));
          return;
        }
        resolve({
          content: stdout.trim(),
        });
      });

      child.on('error', (err) => {
        reject(err);
      });
    });
  }
}
