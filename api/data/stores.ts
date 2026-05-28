import type { Order, Driver, Trajectory, OrderReview } from '../../shared/types';
import { generateFullDataset, type MockDataset } from './mockGenerator';

class DataStore {
  private dataset: MockDataset | null = null;
  private lastRefreshTime: Date | null = null;
  private refreshInterval = 5 * 60 * 1000;

  constructor() {
    this.refreshData();
  }

  refreshData(): void {
    this.dataset = generateFullDataset();
    this.lastRefreshTime = new Date();
  }

  private ensureData(): MockDataset {
    if (!this.dataset) {
      this.refreshData();
    }
    
    const now = new Date();
    if (this.lastRefreshTime && now.getTime() - this.lastRefreshTime.getTime() > this.refreshInterval) {
      this.refreshData();
    }
    
    return this.dataset!;
  }

  getOrders(): Order[] {
    return this.ensureData().orders;
  }

  getDrivers(): Driver[] {
    return this.ensureData().drivers;
  }

  getTrajectories(): Trajectory[] {
    return this.ensureData().trajectories;
  }

  getReviews(): OrderReview[] {
    return this.ensureData().reviews;
  }

  getAreas() {
    return this.ensureData().areas;
  }

  getDataset(): MockDataset {
    return this.ensureData();
  }
}

export const dataStore = new DataStore();
