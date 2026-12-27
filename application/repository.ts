import type { Catalog } from "../domain/catalog";
import type { Album, Command } from "../domain/inventory";
export type Scope = { profile: string; alias?: string; catalog: Catalog };
export type Submission = {
  operation: string;
  revision: number;
  command: Command;
};
export interface Repository {
  load(scope: Scope): Promise<Album>;
  commit(scope: Scope, input: Submission): Promise<Album>;
  favorites(
    scope: Scope,
    change?: { team: string; selected: boolean },
  ): Promise<string[]>;
}
export class Conflict extends Error {}
