import { profileName } from "../adapters/catalogs";
import { useState } from "react";
import { ArrowLeft, Check, Copy, HardDrive, Save } from "lucide-react";
import { createBackup, maxBackupLength, readBackup } from "../domain/backup";
import { stats, type Counts } from "../domain/catalog";
import type { ScreenProps } from "./shared";

function fileName(collection: string) {
  const now = new Date();
  const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
  return "cromazo-" + collection + "-" + date + ".json";
}

async function deliver(text: string, name: string) {
  const file = new File([text], name, { type: "application/json" });
  // Sharing needs HTTPS. The LAN preview falls back to a normal download.
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] });
    return;
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function Backup({
  scope: { catalog, profile },
  album,
  busy,
  save,
  close,
}: ScreenProps & { close: () => void }) {
  const [text, setText] = useState("");
  const [incoming, setIncoming] = useState<Counts>();
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const owner = profileName(profile);
  const backup = createBackup(catalog, album);
  const now = stats(album.goal, album.quantities);

  function review(source: string) {
    setInfo("");
    try {
      setIncoming(readBackup(source, catalog));
      setError("");
    } catch (err) {
      setIncoming(undefined);
      setError(err instanceof Error ? err.message : "No se pudo leer.");
    }
  }
  async function open(file?: File) {
    if (!file) return;
    setText("");
    if (file.size > maxBackupLength) {
      setIncoming(undefined);
      setError("Este archivo es demasiado grande.");
      return;
    }
    try {
      review(await file.text());
    } catch {
      setIncoming(undefined);
      setError("No se pudo leer el archivo.");
    }
  }
  async function saveFile() {
    setError("");
    setInfo("");
    try {
      await deliver(backup, fileName(catalog.id));
      setInfo("Copia preparada. Comprueba que el archivo se ha guardado.");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError("No se pudo crear el archivo. Prueba con Copiar texto.");
    }
  }
  function copyText() {
    const field = document.getElementById("backup-text");
    if (!(field instanceof HTMLTextAreaElement)) return;
    field.focus();
    field.select();
    // The async clipboard API is unavailable on the HTTP phone preview.
    const copied = document.execCommand("copy");
    setInfo(
      copied
        ? "Texto copiado. Pégalo en una nota para guardarlo."
        : "Mantén pulsado el texto y elige Copiar.",
    );
  }
  async function confirm() {
    if (!incoming) return;
    if (
      await save({ kind: "import", quantities: incoming }, "¡Copia recuperada!")
    )
      close();
  }

  if (incoming) {
    const next = stats(album.goal, incoming);
    const rows = [
      ["Cromos distintos", now.owned, next.owned],
      ["Repes", now.spare, next.spare],
      ["Total", now.total, next.total],
    ] as const;
    return (
      <section className="workflow">
        <h1>Recuperar copia</h1>
        <p className="hint">
          La copia sustituirá todo el álbum de {owner}. No se suma a lo que
          tienes.
        </p>
        <div className="list">
          {rows.map(([label, before, after]) => (
            <div className="card backup-row" key={label}>
              <strong>{label}</strong>
              <b>
                {before} → {after}
              </b>
            </div>
          ))}
        </div>
        {next.total < now.total && (
          <p role="alert">Ojo: la copia tiene menos cromos que tu álbum.</p>
        )}
        <div className="actions">
          <button disabled={busy} onClick={() => setIncoming(undefined)}>
            Cancelar
          </button>
          <button className="primary" disabled={busy} onClick={confirm}>
            <Check size={18} />
            Sustituir mi álbum
          </button>
        </div>
      </section>
    );
  }
  return (
    <section className="workflow">
      <button className="link" onClick={close}>
        <ArrowLeft size={18} />
        Volver a mi colección
      </button>
      <div className="row">
        <h1>Copia de seguridad</h1>
        <HardDrive size={28} />
      </div>
      {error && <p role="alert">{error}</p>}
      <p role="status" className="hint">
        {info}
      </p>
      <h2>Guardar</h2>
      {now.total ? (
        <>
          <p className="hint">
            Guarda los {now.total} cromos de {owner} fuera de la app.
          </p>
          <button className="primary" onClick={saveFile}>
            <Save size={18} />
            Guardar archivo
          </button>
          <label>
            O copia este texto
            <textarea id="backup-text" rows={2} readOnly value={backup} />
          </label>
          <button className="link" onClick={copyText}>
            <Copy size={17} />
            Copiar texto
          </button>
        </>
      ) : (
        <p className="hint">Todavía no tienes cromos que guardar.</p>
      )}
      <h2>Recuperar</h2>
      <label>
        Elige un archivo
        <input
          type="file"
          onChange={(e) => {
            void open(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      <label>
        O pega el texto de una copia
        <textarea
          rows={2}
          autoComplete="off"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <button
        className="primary"
        disabled={!text.trim()}
        onClick={() => review(text)}
      >
        Revisar copia
      </button>
    </section>
  );
}
