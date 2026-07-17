export class UploadsModuleRepository {
  async health() {
    return { module: "uploads", healthy: true };
  }
}
