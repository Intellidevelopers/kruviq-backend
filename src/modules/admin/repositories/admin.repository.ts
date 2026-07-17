export class AdminModuleRepository {
  async health() {
    return { module: "admin", healthy: true };
  }
}
