import { TeamBadge } from "./TeamBadge";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, ChevronRight, Star } from "lucide-react";
import { sampleFixtures } from "../adapters/fixtures";
import type { Repository } from "../application/repository";
import { browse, stats, type Filter } from "../domain/catalog";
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
  const matches = sampleFixtures(catalog, monday);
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
            Todavía no hay cromos de este equipo en la muestra.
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
          Esta semana · {shortDate.format(monday)} –{" "}
          {shortDate.format(calendarDay(monday, 6))}
        </p>
      </div>
      <p className="sample-note">Partidos ficticios para probar la app.</p>
      <section className="pinned">
        <h2>Mis favoritos</h2>
        {pinned.length ? (
          <div className="shortcuts">
            {pinned.map((name) => (
              <button key={name} onClick={() => openTeam(name)}>
                <TeamBadge team={name} />
                <Star size={16} fill="currentColor" />
                {name}
              </button>
            ))}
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
        {matches.map(({ kickoff, home, away }) => (
          <article key={home + away} className="fixture">
            <time dateTime={kickoff.toISOString()}>
              {day.format(kickoff)} · {time.format(kickoff)}
            </time>
            {club(home)}
            {club(away)}
          </article>
        ))}
        {!matches.length && (
          <p className="empty">Esta semana no hay partidos en la muestra.</p>
        )}
      </section>
    </section>
  );
}
