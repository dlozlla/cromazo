import { initialProfiles, updateProfiles, type Profile, type ProfileChange } from "../domain/profiles";
import {
  Conflict,
  type Repository,
  type Scope,
  type Submission,
} from "../application/repository";
import { apply, type Album } from "../domain/inventory";
import type { Counts } from "../domain/catalog";

function initial({ profile, catalog }: Scope): Album {
  const quantities: Counts =
    profile === "Azul" && catalog.id === "liga"
      ? { par: 1, vin: 1, cam: 1, cou: 2 }
      : {};
  return {
    quantities,
    revision: 0,
    goal: catalog.goal,
    catalogVersion: catalog.version,
    undo: {},
  };
}

function connect(name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore("albums");
      req.result.createObjectStore("operations");
    };
    req.onblocked = () =>
      reject(Error("Cierra otras pestañas de Cromazo y vuelve a intentarlo."));
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
  });
}
const profilesKey = "profiles-v1";

// Keep profile changes, albums, favorites and receipts in one transaction.
export async function profileList(change?: ProfileChange, name = "cromazo") {
  const db = await connect(name);
  try {
    return await new Promise<Profile[]>((resolve, reject) => {
      const tx = db.transaction(["albums", "operations"], change ? "readwrite" : "readonly");
      const store = tx.objectStore("albums");
      const read = store.get(profilesKey);
      let result: Profile[];
      let failure: unknown;
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(failure ?? tx.error ?? Error("No se pudo guardar el perfil."));
      read.onsuccess = () => {
        try {
          result = read.result ?? initialProfiles;
          if (!change) return;
          result = updateProfiles(result, change);
          store.put(result, profilesKey);
          if (change.kind === "delete") {
            const id = change.previous.id;
            const range = IDBKeyRange.bound([id], [id, []], false, true);
            store.delete(range);
            tx.objectStore("operations").delete(range);
          }
        } catch (error) {
          failure = error;
          tx.abort();
        }
      };
    });
  } finally {
    db.close();
  }
}

// A stale tab must not recreate a removed profile on its next write.
function checkProfile(store: IDBObjectStore, id: string) {
  const read = store.get(profilesKey);
  read.onsuccess = () => {
    const profiles: Profile[] | undefined = read.result;
    if (profiles && !profiles.some((profile) => profile.id === id))
      store.transaction.abort();
  };
}

const keyFor = ({ profile, catalog }: Scope) => [profile, catalog.id];

export function localRepository(name = "cromazo"): Repository {
  async function transact(scope: Scope, input?: Submission): Promise<Album> {
    const db = await connect(name);
    try {
      return await new Promise<Album>((resolve, reject) => {
        const tx = db.transaction(["albums", "operations"], "readwrite");
        const albums = tx.objectStore("albums"),
          operations = tx.objectStore("operations");
        checkProfile(albums, scope.profile);
        const key = keyFor(scope);
        const snapshot = albums.get(key);
        const receipt = input
          ? operations.get([...key, input.operation])
          : undefined;
        let result: Album;
        let failure: unknown;
        tx.oncomplete = () => resolve(result);
        tx.onabort = () =>
          reject(failure ?? tx.error ?? Error("No se pudo guardar."));
        // Requests run in order. Validate and write synchronously in the last callback.
        (receipt ?? snapshot).onsuccess = () => {
          try {
            const current: Album = snapshot.result ?? initial(scope);
            const { catalog } = scope;
            if (
              !Number.isSafeInteger(current.revision) ||
              !current.quantities ||
              !Array.isArray(current.goal)
            )
              throw Error(
                "No se ha podido leer el álbum. Los datos se han conservado.",
              );
            if (!input) {
              result = current;
              if (current.catalogVersion !== catalog.version) {
                const known = new Set(catalog.cards.map((c) => c.id));
                if (
                  [...current.goal, ...Object.keys(current.quantities)].some(
                    (id) => !known.has(id),
                  )
                )
                  throw Error(
                    "El catálogo ha cambiado. Revisa los cromos antes de continuar.",
                  );
                // D25 replaces only the short-lived 478-card trial target.
                const trialGoal =
                  catalog.id === "laliga-es-2526" &&
                  current.catalogVersion === "es-2025-26-v1" &&
                  current.goal.length === 478 &&
                  catalog.cards
                    .filter((c) => c.release === "Inicial")
                    .every((c) => current.goal.includes(c.id));
                result = {
                  ...current,
                  goal: trialGoal ? catalog.goal : current.goal,
                  catalogVersion: catalog.version,
                  revision: current.revision + 1,
                };
              }
              if (!snapshot.result || result !== current)
                albums.put(result, key);
              return;
            }
            const signature = JSON.stringify(input.command);
            if (receipt?.result) {
              if (receipt.result.signature !== signature)
                throw Error("La operación ya existe con otros cromos.");
              result = receipt.result.album;
              return;
            }
            if (
              current.revision !== input.revision ||
              current.catalogVersion !== catalog.version
            )
              throw new Conflict(
                "Tu álbum ha cambiado. Revisa las cantidades y vuelve a intentarlo.",
              );
            result = apply(
              current,
              catalog.cards,
              input.command,
              input.operation,
            );
            albums.put(result, key);
            operations.add({ signature, album: result }, [
              ...key,
              input.operation,
            ]);
          } catch (error) {
            failure = error;
            tx.abort();
          }
        };
      });
    } finally {
      db.close();
    }
  }
  // Preferences have their own key and never advance the inventory revision.
  const favorites: Repository["favorites"] = async (scope, change) => {
    const db = await connect(name);
    try {
      return await new Promise<string[]>((resolve, reject) => {
        const tx = db.transaction("albums", change ? "readwrite" : "readonly");
        const store = tx.objectStore("albums");
        checkProfile(store, scope.profile);
        const key = [...keyFor(scope), "favorite-teams-v1"];
        const read = store.get(key);
        let teams: string[];
        tx.oncomplete = () => resolve(teams);
        tx.onabort = () =>
          reject(tx.error ?? Error("No se pudieron leer los favoritos."));
        read.onsuccess = () => {
          teams = read.result ?? [];
          if (
            !Array.isArray(teams) ||
            !teams.every((t) => typeof t === "string")
          ) {
            tx.abort();
            return;
          }
          if (!change) return;
          const unique = new Set(teams);
          if (change.selected) unique.add(change.team);
          else unique.delete(change.team);
          teams = [...unique];
          store.put(teams, key);
        };
      });
    } finally {
      db.close();
    }
  };
  return { load: (scope) => transact(scope), commit: transact, favorites };
}
