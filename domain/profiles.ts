export const icons = ["⚽", "🦖", "🚀", "🦊", "🐼", "⭐", "🐙", "🏀", "🐯", "🎮"];
export type Profile = { id: string; name: string; icon: string };
export const initialProfiles: Profile[] = [
  { id: "Azul", name: "Azul", icon: "⚽" },
  { id: "Verde", name: "Verde", icon: "🦖" },
];
export type ProfileChange =
  | { kind: "add"; profile: Profile }
  | { kind: "edit"; profile: Profile; previous: Profile }
  | { kind: "delete"; previous: Profile };

export function updateProfiles(current: Profile[], change: ProfileChange) {
  if (change.kind !== "add") {
    const old = current.find((p) => p.id === change.previous.id);
    if (!old || old.name !== change.previous.name || old.icon !== change.previous.icon)
      throw Error("El perfil ha cambiado. Vuelve a abrirlo.");
    if (change.kind === "delete") {
      if (current.length === 1) throw Error("Necesitas al menos un perfil.");
      return current.filter((p) => p.id !== old.id);
    }
    if (change.profile.id !== old.id) throw Error("Perfil incorrecto.");
  }
  const profile = { ...change.profile, name: change.profile.name.trim().normalize() };
  if (!profile.name || profile.name.length > 16 || !icons.includes(profile.icon))
    throw Error("Elige un icono y escribe un alias de hasta 16 caracteres.");
  if (current.some((p) => p.id !== profile.id &&
      p.name.toLocaleLowerCase("es") === profile.name.toLocaleLowerCase("es")))
    throw Error("Ya hay un perfil con ese alias.");
  if (change.kind === "edit")
    return current.map((p) => p.id === profile.id ? profile : p);
  if (!profile.id || current.some((p) => p.id === profile.id))
    throw Error("Ya existe ese perfil.");
  return [...current, profile];
}
