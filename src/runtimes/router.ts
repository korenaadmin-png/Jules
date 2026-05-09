import { RuntimeProvider, RuntimeResponse, RuntimeTier, RuntimeConfig } from './types';

export class RuntimeRouter {
  private providers: Map<RuntimeTier, RuntimeProvider[]> = new Map();

  constructor() {
    this.providers.set(RuntimeTier.SUBSCRIPTION, []);
    this.providers.set(RuntimeTier.API, []);
    this.providers.set(RuntimeTier.LOCAL, []);
  }

  registerProvider(tier: RuntimeTier, provider: RuntimeProvider) {
    this.providers.get(tier)?.push(provider);
  }

  async execute(prompt: string, config: RuntimeConfig, context: any): Promise<RuntimeResponse> {
    const tiers = [
      RuntimeTier.SUBSCRIPTION,
      RuntimeTier.API,
      RuntimeTier.LOCAL
    ];

    // Reorder based on preferred tier
    const sortedTiers = [
      config.preferredTier,
      ...tiers.filter(t => t !== config.preferredTier)
    ];

    for (const tier of sortedTiers) {
      const tierProviders = this.providers.get(tier) || [];
      for (const provider of tierProviders) {
        try {
          console.log(`Attempting execution with ${provider.name} (Tier ${tier})...`);
          return await provider.execute(prompt, context);
        } catch (error) {
          console.warn(`${provider.name} failed:`, error);
          continue; // Try next provider or next tier
        }
      }
    }

    throw new Error('All runtime providers failed or no providers available.');
  }
}
