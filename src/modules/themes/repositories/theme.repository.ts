import { BaseRepository } from "../../../common/repositories/base.repository";
import { ThemeDocument, ThemeModel } from "../models/theme.model";

export class ThemeRepository extends BaseRepository<ThemeDocument> {
  constructor() {
    super(ThemeModel);
  }
}
