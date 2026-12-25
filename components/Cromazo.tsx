"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowLeftRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Layers,
  PackageOpen,
  UserRound,
  X,
  HardDrive,
} from "lucide-react";
import { catalogs, laLiga, profileName, profiles } from "../adapters/catalogs";
import { loadDrafts, storeDrafts } from "../adapters/drafts";
import { localRepository } from "../adapters/indexed-db";
import { operationId } from "../application/operation-id";
import { Conflict, type Scope } from "../application/repository";
import type { Album, Command } from "../domain/inventory";
import { Collection } from "./Collection";
import { Setup } from "./Setup";
import { Pack } from "./Pack";
import { emptyPack } from "../domain/pack";
import { Matches } from "./Matches";
import { Trade } from "./Trade";
import { emptyBasket } from "../domain/trade";
import { emptyPatio } from "../domain/patio";
const repository = localRepository();
const screens = [
  { label: "Mi colección", icon: BookOpen, view: Collection },
  { label: "Abrir sobre", icon: PackageOpen, view: Pack },
  { label: "Partidos", icon: CalendarDays, view: Matches },
  { label: "Cambiar", icon: ArrowLeftRight, view: Trade },
];
function problem(error: unknown) {
  if (error instanceof DOMException)
    return "No se puede guardar en este navegador. Comprueba el espacio y los permisos.";
  return error instanceof Error
    ? error.message
    : "No se ha podido abrir el álbum.";
}

// Read the initial preference after hydration. A different tab must never
// switch this tab's collection and discard an in-progress pack or trade.
const subscribe = () => () => {};
function preferredCatalog() {
  try {
    const id = sessionStorage.getItem("cromazo.catalog");
    return catalogs.find((c) => c.id === id) ?? laLiga;
  } catch {
    return laLiga;
  }
}
// The last profile survives closing the app. Read it once per page load so a
// change in another tab cannot switch this one.
const profileKey = "cromazo.profile";
let lastProfile: string | undefined;
function preferredProfile() {
  if (lastProfile === undefined) {
    let id: string | null = null;
    try {
      id = localStorage.getItem(profileKey);
    } catch {
      // Use the first profile when preferences cannot be read.
    }
    lastProfile = profiles.some((p) => p.id === id) ? id! : profiles[0].id;
  }
  return lastProfile;
}
export function Cromazo({ logo }: { logo: string }) {
  const preferred = useSyncExternalStore(
    subscribe,
    preferredCatalog,
    () => laLiga,
  );
  const rememberedProfile = useSyncExternalStore(
    subscribe,
    preferredProfile,
    () => profiles[0].id,
  );
  const [chosenProfile, setProfile] = useState<string>(),
    [selected, setCatalog] = useState<typeof laLiga>();
  const profile = chosenProfile ?? rememberedProfile;
  function chooseProfile(id: string) {
    setProfile(id);
    try {
      localStorage.setItem(profileKey, id);
    } catch {
      // Keep selection usable when preferences cannot be stored.
    }
  }
  const catalog = selected ?? preferred;
  function chooseCatalog(id: string) {
    const next = catalogs.find((c) => c.id === id);
    if (!next) return;
    setCatalog(next);
    try {
      sessionStorage.setItem("cromazo.catalog", id);
    } catch {
      // Keep selection usable when preferences cannot be stored.
    }
    window.scrollTo(0, 0);
  }
  const [screen, navigate] = useState(0),
    [busy, setBusy] = useState(false);
  return (
    <div className="shell">
      <header>
        <div className="row">
          <div className="brand">
            {/* The same UI can also be opened as a self-contained offline preview. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img width="58" height="58" src={logo} alt="" />
            <span>Cromazo</span>
          </div>
          <label className="profile">
            <UserRound size={17} />
            {profileName(profile)}
            <ChevronDown size={16} />
            <select
              aria-label="Perfil"
              value={profile}
              disabled={busy}
              onChange={(e) => chooseProfile(e.target.value)}
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="catalog">
          <Layers size={17} />
          <span>Mis colecciones</span>
          <strong>
            {catalog.id === "liga"
              ? "Muestra · 7"
              : catalog.sample
                ? "Liga de prueba"
                : "LaLiga 25/26"}
          </strong>
          <ChevronDown size={16} />
          <select
            aria-label="Mis colecciones"
            value={catalog.id}
            disabled={busy}
            onChange={(e) => chooseCatalog(e.target.value)}
          >
            {[laLiga, ...catalogs.filter((c) => c !== laLiga)].map((c) => (
              <option key={c.id} value={c.id}>
                {c.id === "liga"
                  ? "Muestra · 7 cromos"
                  : c.title + " · " + c.edition}
              </option>
            ))}
          </select>
        </label>
      </header>
      <main>
        <div className="demo">
          <HardDrive size={14} />
          Demo · Guardado en este dispositivo
        </div>
        <Session
          key={profile + catalog.id}
          scope={{ profile, catalog }}
          screen={screen}
          busy={busy}
          setBusy={setBusy}
        />
      </main>
      <nav aria-label="Secciones">
        {screens.map(({ label, icon: Icon }, i) => (
          <button
            key={label}
            disabled={busy}
            aria-current={screen === i ? "page" : undefined}
            onClick={() => {
              navigate(i);
              window.scrollTo(0, 0);
            }}
          >
            <Icon size={24} strokeWidth={2.5} />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Session({
  scope,
  screen,
  busy,
  setBusy,
}: {
  scope: Scope;
  screen: number;
  busy: boolean;
  setBusy: (busy: boolean) => void;
}) {
  const [album, setAlbum] = useState<Album>(),
    [message, notify] = useState(""),
    [error, fail] = useState("");
  const [pack, setPack] = useState(emptyPack);
  const [basket, setBasket] = useState(emptyBasket);
  const [patio, setPatio] = useState(emptyPatio);
  const [settingUp, setSettingUp] = useState(false);
  const [attempt, retry] = useState(0);
  const lock = useRef(false);
  const { profile, catalog } = scope;
  useEffect(() => {
    let active = true;
    repository.load({ profile, catalog }).then(
      (a) => {
        if (!active) return;
        const drafts = loadDrafts({ profile, catalog }, a);
        setPack(drafts.pack);
        setBasket(drafts.basket);
        setPatio(drafts.patio);
        setAlbum(a);
      },
      (err) => {
        if (active) fail(problem(err));
      },
    );
    return () => {
      active = false;
    };
  }, [profile, catalog, attempt]);
  useEffect(() => {
    if (album && !busy)
      storeDrafts({ profile, catalog }, { pack, basket, patio });
  }, [album, busy, profile, catalog, pack, basket, patio]);
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => notify(""), 1600);
      return () => clearTimeout(t);
    }
  }, [message]);
  async function save(command: Command, success: string) {
    if (lock.current || !album) return false;
    lock.current = true;
    setBusy(true);
    fail("");
    notify("");
    try {
      const operation = operationId();
      const { kind } = command;
      if (kind === "pack" || kind === "trade")
        storeDrafts(scope, { pack, basket, patio }, { kind, operation });
      const updated = await repository.commit(scope, {
        operation,
        command,
        revision: album.revision,
      });
      setAlbum(updated);
      notify(success);
      return true;
    } catch (err) {
      fail(problem(err));
      if (err instanceof Conflict) retry((i) => i + 1);
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const View = screens[screen].view;
  return (
    <>
      {error && (
        <div role="alert" className="error">
          {error}
          <button
            onClick={() => {
              fail("");
              retry((i) => i + 1);
            }}
          >
            {album ? <X size={21} aria-label="Cerrar" /> : "Reintentar"}
          </button>
        </div>
      )}
      <div role="status" className={message ? "notice" : "sr-only"}>
        {message}
      </div>
      {album && settingUp && (
        <div hidden={screen !== 0}>
          <Setup
            scope={scope}
            album={album}
            busy={busy}
            save={save}
            close={() => {
              setSettingUp(false);
              window.scrollTo(0, 0);
            }}
          />
        </div>
      )}
      {album
        ? (!settingUp || screen !== 0) && (
            <View
              scope={scope}
              favorites={repository.favorites}
              album={album}
              busy={busy}
              save={save}
              pack={pack}
              setPack={setPack}
              basket={basket}
              setBasket={setBasket}
              patio={patio}
              setPatio={setPatio}
              startSetup={() => {
                setSettingUp(true);
                window.scrollTo(0, 0);
              }}
            />
          )
        : !error && <p className="empty">Abriendo tu álbum…</p>}
    </>
  );
}
