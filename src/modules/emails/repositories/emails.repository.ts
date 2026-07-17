export class EmailsModuleRepository {
  async health() {
    return { module: "emails", healthy: true };
  }
}
