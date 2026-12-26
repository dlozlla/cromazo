import { TeamBadge } from "./TeamBadge";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, ChevronRight, Star } from "lucide-react";
import { sampleFixtures } from "../adapters/fixtures";
import {
  fetchMatchday,
  saveMatchday,
  savedMatchday,
} from "../adapters/live-fixtures";
import type { Repository } from "../application/repository";
import { browse, stats, type Filter } from "../domain/catalog";
import {
  isProvisional,
  isStale,
  type Fixture,
  type Matchday,
} from "../domain/fixtures";
import { calendarDay, startOfWeek } from "../domain/week";
import { CardInfo, Empty, QuantityTabs, type ScreenProps } from "./shared";

const day = new Intl.DateTimeFormat("es-ES", {
  weekday: "long",
  day: "numeric",
});
const shortDate = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
});
const time = new Intl.DateTimeFormat("es-ES", {
  hour: "2-digit",
  minute: "2-digit",
});
const updated = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
function when(kickoff: string | null, provisional = false) {
  if (!kickoff) return "Fecha por confirmar";
  const date = new Date(kickoff);
  return (
    day.format(date) +
    " · " +
    (provisional ? "horario por confirmar" : time.format(date))
  );
}

function useMatchday(enabled: boolean) {
  const [matchday, setMatchday] = useState<Matchday | undefined>(() =>
    enabled ? savedMatchday() : undefined,
  );
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(enabled);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let running = false;
    async function refresh() {
      if (running || document.visibilityState === "hidden") return;
      if (!isStale(savedMatchday(), Date.now())) {
        setLoading(false);
        return;
      }
      running = true;
      setLoading(true);
      try {
        const latest = await fetchMatchday();
        saveMatchday(latest);
        if (active) {
          setMatchday(latest);
          setFailed(false);
        }
      } catch {
        if (active) setFailed(true);
      } finally {
        running = false;
        if (active) setLoading(false);
      }
    }
    void refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [enabled, attempt]);
  return {
    matchday,
    failed,
    loading,
    retry: () => setAttempt((n) => n + 1),
  };
}

function useMonday() {
  const [monday, setMonday] = useState(() => startOfWeek(new Date()));
  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      const start = startOfWeek(new Date());
      setMonday(start);
      timer = window.setTimeout(
        refresh,
        Math.max(1000, calendarDay(start, 7).getTime() - Date.now()),
      );
    }
    refresh();
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return monday;
}

export function Matches({
  scope,
  album,
  favorites,
}: ScreenProps & { favorites: Repository["favorites"] }) {
  const { catalog, profile } = scope;
  const monday = useMonday();
  const live = !catalog.sample;
  const { matchday, failed, loading, retry } = useMatchday(live);
  const matches: Fixture[] = live
    ? (matchday?.fixtures ?? [])
    : sampleFixtures(catalog, monday).map(({ home, away, kickoff }) => ({
        id: home + away,
        home,
        away,
        kickoff: kickoff.toISOString(),
      }));
  const provisional = live && isProvisional(matches);
  const [pinned, setPinned] = useState<string[]>([]);
  const [pending, setPending] = useState(true);
  const [error, setError] = useState("");
  const [team, setTeam] = useState("");
  const [filter, setFilter] = useState<Filter>("Todos");
  useEffect(() => {
    let active = true;
    favorites({ catalog, profile })
      .then(
        (teams) => {
          if (active) setPinned(teams);
        },
        () => {
          if (active) setError("No se pudieron leer tus favoritos.");
        },
      )
      .finally(() => {
        if (active) setPending(false);
      });
    return () => {
      active = false;
    };
  }, [favorites, profile, catalog]);
  async function toggle(name: string) {
    setPending(true);
    setError("");
    try {
      setPinned(
        await favorites(scope, {
          team: name,
          selected: !pinned.includes(name),
        }),
      );
    } catch {
      setError("No se pudo guardar el favorito. Vuelve a intentarlo.");
    } finally {
      setPending(false);
    }
  }
  function openTeam(name: string) {
    setTeam(name);
    setFilter("Todos");
    window.scrollTo(0, 0);
  }
  function star(name: string) {
    const selected = pinned.includes(name);
    return (
      <button
        className="star"
        disabled={pending}
        aria-pressed={selected}
        aria-label={
          (selected ? "Quitar de favoritos a " : "Añadir a favoritos a ") + name
        }
        onClick={() => toggle(name)}
      >
        <Star size={21} fill={selected ? "currentColor" : "none"} />
      </button>
    );
  }
  function club(name: string) {
    return (
      <div
        key={name}
        className={"club" + (pinned.includes(name) ? " favorite" : "")}
      >
        {star(name)}
        <button
          className="club-name"
          aria-label={"Ver cromos de " + name}
          onClick={() => openTeam(name)}
        >
          <span className="team-name">
            <TeamBadge team={name} />
            {name}
          </span>
          <ChevronRight size={17} />
        </button>
      </div>
    );
  }
  if (team) {
    const squad = catalog.cards.filter((card) => card.team === team);
    const goal = new Set(album.goal);
    const counts = stats(
      squad.filter((c) => goal.has(c.id)).map((card) => card.id),
      album.quantities,
    );
    const visible = browse(squad, album.quantities, { filter, text: "", goal });
    return (
      <section className="workflow fixtures">
        <button className="link" onClick={() => openTeam("")}>
          <ArrowLeft size={18} />
          Volver a partidos
        </button>
        <div className="row gap">
          <h1 className="team-name">
            <TeamBadge team={team} />
            {team}
          </h1>
          {star(team)}
        </div>
        {error && <p role="alert">{error}</p>}
        {squad.length === 0 ? (
          <p className="empty">
            {catalog.sample
              ? "Todavía no hay cromos de este equipo en la muestra."
              : "Este equipo no tiene cromos en la colección " +
                catalog.edition +
                "."}
          </p>
        ) : (
          <>
            <p className="hint">
              Tienes {counts.completed} de {counts.size} cromos{" "}
              {catalog.sample ? "de la muestra" : "del equipo"}.
            </p>
            <QuantityTabs value={filter} onChange={setFilter} />
            <div className="list">
              {visible.map((card) => (
                <article key={card.id} className="card">
                  <CardInfo
                    card={card}
                    q={album.quantities[card.id] ?? 0}
                    optional={!goal.has(card.id)}
                  />
                  <span className="quantity">
                    Tengo {album.quantities[card.id] ?? 0}
                  </span>
                </article>
              ))}
              {!visible.length && <Empty searched={false} />}
            </div>
          </>
        )}
      </section>
    );
  }
  return (
    <section className="workflow fixtures">
      <div className="fixture-heading">
        <div className="row">
          <h1>Partidos</h1>
          <CalendarDays size={26} />
        </div>
        <p>
          {live
            ? matchday?.round
              ? "LaLiga · Jornada " + matchday.round
              : "LaLiga · Próxima jornada"
            : "Esta semana · " +
              shortDate.format(monday) +
              " – " +
              shortDate.format(calendarDay(monday, 6))}
        </p>
      </div>
      {!live && (
        <p className="sample-note">Partidos ficticios para probar la app.</p>
      )}
      {live && failed && (
        <div className="sample-note" role="status">
          {matchday
            ? "No se ha podido actualizar. Estos son los últimos datos guardados."
            : "No se han podido cargar los partidos. Comprueba la conexión."}
          <button disabled={loading} onClick={retry}>
            Reintentar
          </button>
        </div>
      )}
      <section className="pinned">
        <h2>Mis favoritos</h2>
        {pinned.length ? (
          <div className="shortcuts">
            {pinned.map((name) => {
              const match = live
                ? matches.find((m) => m.home === name || m.away === name)
                : undefined;
              return (
                <button key={name} onClick={() => openTeam(name)}>
                  <TeamBadge team={name} />
                  <Star size={16} fill="currentColor" />
                  {match ? (
                    <span className="next-match">
                      {match.home} – {match.away}
                      <small>{when(match.kickoff, provisional)}</small>
                    </span>
                  ) : (
                    name
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="hint">
            Toca la estrella de un equipo para tenerlo aquí.
          </p>
        )}
      </section>
      {error && <p role="alert">{error}</p>}
      <section className="schedule">
        <h2>Todos los partidos</h2>
        <p className="hint">Toca un equipo para ver sus cromos.</p>
        {matches.map(({ id, kickoff, home, away }) => (
          <article key={id} className="fixture">
            <time dateTime={kickoff ?? undefined}>
              {when(kickoff, provisional)}
            </time>
            {club(home)}
            {club(away)}
          </article>
        ))}
        {!matches.length && !failed && (
          <p className="empty">
            {!live
              ? "Esta semana no hay partidos en la muestra."
              : loading
                ? "Buscando la próxima jornada…"
                : "Ahora mismo no hay próxima jornada."}
          </p>
        )}
        {live && matchday && (
          <p className="hint">
            Actualizado el {updated.format(matchday.updatedAt)}. Los horarios
            pueden cambiar. Datos de TheSportsDB.
          </p>
        )}
      </section>
    </section>
  );
}
