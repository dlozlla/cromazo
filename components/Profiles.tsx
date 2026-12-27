import { useEffect, useRef, useState } from "react";
import { ChevronDown, Pencil, Plus, Trash2, X } from "lucide-react";
import { icons, type Profile, type ProfileChange } from "../domain/profiles";
import { operationId } from "../application/operation-id";

type Props = {
  profiles: Profile[];
  active: Profile;
  busy: boolean;
  choose: (id: string) => void;
  save: (change: ProfileChange) => Promise<void>;
};

export function Profiles({ profiles, active, busy, choose, save }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"list" | "add" | "edit" | "delete">("list");
  const [target, setTarget] = useState(active);
  const [alias, setAlias] = useState("");
  const [icon, setIcon] = useState(icons[0]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (mode === "add" || mode === "edit") input.current?.focus();
  }, [mode]);

  function edit(profile?: Profile) {
    if (profile) setTarget(profile);
    setAlias(profile?.name ?? "");
    setIcon(profile?.icon ?? icons[0]);
    setMode(profile ? "edit" : "add");
  }
  async function submit() {
    if (saving || mode === "list") return;
    setSaving(true);
    setError("");
    try {
      if (mode === "delete") {
        await save({ kind: "delete", previous: target });
      } else {
        const profile = { id: mode === "add" ? operationId() : target.id, name: alias, icon };
        if (mode === "add") await save({ kind: "add", profile });
        else await save({ kind: "edit", previous: target, profile });
      }
      dialog.current?.close();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo guardar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <label className="profile">
        <span aria-hidden>{active.icon}</span>
        <span className="alias">{active.name}</span>
        <ChevronDown size={16} />
        <select aria-label="Perfil" value={active.id} disabled={busy}
          onChange={(event) => {
            const id = event.target.value;
            if (id) choose(id);
            else {
              setMode("list");
              setError("");
              dialog.current?.showModal();
            }
          }}>
          {profiles.map((p) => <option key={p.id} value={p.id}>{p.icon} {p.name}</option>)}
          <option value="">Gestionar perfiles</option>
        </select>
      </label>
      <dialog ref={dialog} className="undo-dialog profiles" aria-labelledby="profile-title"
        onCancel={(event) => { if (saving) event.preventDefault(); }}>
        <div className="row">
          <h2 id="profile-title">
            {mode === "list" && "Mis perfiles"}
            {mode === "add" && "Crear perfil"}
            {mode === "edit" && "Editar perfil"}
            {mode === "delete" && "¿Eliminar " + target.name + "?"}
          </h2>
          <button className="square" aria-label="Cerrar" disabled={saving}
            onClick={() => dialog.current?.close()}><X size={20} /></button>
        </div>
        {mode === "list" ? (
          <>
            <p>Cada perfil guarda sus colecciones en este dispositivo.</p>
            {profiles.map((p) => (
              <div className="row gap profile-item" key={p.id}>
                <strong>{p.icon} {p.name}</strong>
                <button className="square" aria-label={"Editar " + p.name} onClick={() => edit(p)}>
                  <Pencil size={18} />
                </button>
                {profiles.length > 1 && (
                  <button className="square" aria-label={"Eliminar " + p.name}
                    onClick={() => { setTarget(p); setMode("delete"); }}>
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}
            <button className="primary" onClick={() => edit()}><Plus size={18} /> Crear perfil</button>
          </>
        ) : (
          <form onSubmit={(event) => { event.preventDefault(); void submit(); }}>
            {mode === "delete" ? (
              <p>Se borrarán todos sus álbumes, favoritos y cambios en este dispositivo.
                Guarda una copia de cada álbum antes de continuar. Esta acción no se puede deshacer.</p>
            ) : (
              <>
                <label className="block">Alias
                  <input ref={input} value={alias} required maxLength={16} autoComplete="off"
                    placeholder="Por ejemplo, Rayo" onChange={(e) => setAlias(e.target.value)} />
                </label>
                <p>Usa un apodo para proteger tu privacidad.</p>
                <strong>Elige tu icono</strong>
                <div className="profile-icons">
                  {icons.map((symbol) => (
                    <button type="button" key={symbol} aria-pressed={icon === symbol}
                      onClick={() => setIcon(symbol)}>{symbol}</button>
                  ))}
                </div>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="row gap">
              <button type="button" disabled={saving} onClick={() => { setMode("list"); setError(""); }}>Cancelar</button>
              <button className={mode === "delete" ? "danger" : "primary"} disabled={saving}>
                {mode === "delete" ? "Sí, eliminar" : "Guardar perfil"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
