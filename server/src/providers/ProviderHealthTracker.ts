import { ProviderStatus, ProviderHealth } from './types.js';

export class ProviderHealthTracker {
  private statuses = new Map<string, ProviderStatus>();

  updateStatus(name: string, health: ProviderHealth, errorMessage?: string, latencyMs?: number): void {
    this.statuses.set(name, {
      name,
      health,
      lastChecked: new Date(),
      latencyMs,
      errorMessage
    });
  }

  getStatus(name: string): ProviderStatus {
    const status = this.statuses.get(name);
    if (status) return status;

    // Default status if not checked yet
    return {
      name,
      health: 'AVAILABLE',
      lastChecked: new Date()
    };
  }

  listStatuses(): ProviderStatus[] {
    return Array.from(this.statuses.values());
  }

  clear(): void {
    this.statuses.clear();
  }
}

export const providerHealthTracker = new ProviderHealthTracker();
