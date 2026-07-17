import { HealthRepository } from "../repositories/health.repository";

export class HealthService {
  private readonly health = new HealthRepository();

  api() {
    return this.health.api();
  }

  database() {
    return this.health.database();
  }

  redis() {
    return this.health.redis();
  }
}
