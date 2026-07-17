export class SearchModuleRepository {
  async health() {
    return { module: "search", healthy: true };
  }
}
