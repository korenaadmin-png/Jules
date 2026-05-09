import prisma from '../lib/prisma';

export interface MemoryEntry {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  metadata?: Record<string, any>;
}

export class MemoryManager {
  async addMemory(employeeId: string, entry: MemoryEntry) {
    await prisma.auditLog.create({
      data: {
        employeeId,
        action: 'MEMORY_STORE',
        input: entry as any,
        status: 'SUCCESS',
      }
    });

    // If pgvector was available, we would generate embeddings here
    // const embedding = await generateEmbedding(entry.content);
    // await prisma.$executeRaw`INSERT INTO "MemoryVector" ...`;
  }

  async getRecentContext(employeeId: string, limit: number = 10): Promise<MemoryEntry[]> {
    const logs = await prisma.auditLog.findMany({
      where: { employeeId, action: 'MEMORY_STORE' },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });

    return logs
      .map(l => l.input as unknown as MemoryEntry)
      .reverse();
  }

  async semanticSearch(employeeId: string, query: string, limit: number = 5): Promise<MemoryEntry[]> {
    console.log(`[RAG] Semantic search for: "${query}" in employee ${employeeId} history`);
    // Placeholder: returning recent context as fallback for RAG
    return this.getRecentContext(employeeId, limit);
  }
}
