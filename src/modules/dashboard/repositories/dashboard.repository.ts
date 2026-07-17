export class DashboardModuleRepository {
  async health() {
    return { module: "dashboard", healthy: true };
  }
}
