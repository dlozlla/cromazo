import { TeamBadge } from "./TeamBadge";
import { Backup } from "./Backup";
import { useState } from "react";
import {
  Plus,
  Minus,
  SlidersHorizontal,
  ChevronDown,
  ChartNoAxesColumn,
  Shield,
  X,
  BookPlus,
  ChevronRight,
  HardDrive,
  Ellipsis,
} from "lucide-react";
import {
  browse,
  matchingTeams,
  stats,
  displayPercent,
  type Query,
} from "../domain/catalog";
import {
  QuantityTabs,
  CardInfo,
  Empty,
  SearchBox,
  Undo,
  type ScreenProps,
} from "./shared";

export function Collection(props: ScreenProps & { startSetup: () => void }) {
  const {
    album,
    scope: { catalog },
    save,
    busy,
  } = props;
  const [query, setQuery] = useState<Query>({ text: "", filter: "Todos" });
  const [filters, setFilters] = useState(false);
  const [details, setDetails] = useState(false);
  const [choosingTeam, setChoosingTeam] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [options, setOptions] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const { cards } = catalog,
    counts = album.quantities;
  const progress = stats(album.goal, counts);
  const goalIds = new Set(album.goal);
  const { visible, picker } = props.sections;
  const results = browse(visible, counts, { ...query, goal: goalIds });
  const groups = ["series", "category"] as const;
  const filtered = groups.some((k) => query[k]) || query.special;
  const teams = matchingTeams(cards, "");
  const matches = matchingTeams(cards, teamName);
  function chooseTeam(team?: string) {
    setQuery({ ...query, team });
    setChoosingTeam(false);
    setTeamName("");
  }
  function showBackup(open: boolean) {
    setOptions(false);
    setBackingUp(open);
    window.scrollTo(0, 0);
  }
  if (backingUp) return <Backup {...props} close={() => showBackup(false)} />;
  return (
    <>
      <section className="hero">
        <div className="illustration" aria-hidden="true">
          <div className="field" />
          <i />
          <i />
        </div>
        <div className="relative">
          <p className="eyebrow">
            {catalog.sample ? "Mi colección · Muestra" : catalog.id === "laliga-es-2526" ? "Inicial + Plus" : "Colección completa"}
          </p>
          <h1>
            {catalog.title}
            <br />
            {catalog.edition}
          </h1>
          <div className="meter-label">
            <b>
              {progress.completed} de {progress.size}
            </b>{" "}
            distintos <b>{displayPercent(progress.percent)}</b>
          </div>
          <progress
            value={progress.completed}
            max={progress.size}
            aria-label={
              catalog.sample
                ? "Progreso de la muestra"
                : "Progreso de la colección"
            }
          />
        </div>
        <button
          className="numbers"
          aria-expanded={details}
          onClick={() => setDetails(!details)}
        >
          <span>
            <b>{progress.owned}</b> Tengo
          </span>
          <span>
            <b>{progress.missing}</b> Me faltan
          </span>
          <span>
            <b>{progress.spare}</b> {progress.spare === 1 ? "Repe" : "Repes"}
          </span>
          <ChartNoAxesColumn size={18} />
          <ChevronDown size={16} />
        </button>
        {details && (
          <div className="breakdown">
            {catalog.id === "laliga-es-2526" && (
              <p>478 iniciales + 92 de Plus. Los 20 estadios son opcionales.</p>
            )}
            <p>
              {progress.total} {progress.total === 1 ? "cromo" : "cromos"} en
              total · {progress.duplicateTypes}{" "}
              {progress.duplicateTypes === 1 ? "cromo" : "cromos"} con repes
            </p>
            {teams.map((team) => {
              const goal = cards
                .filter((c) => c.team === team && goalIds.has(c.id))
                .map((c) => c.id);
              return (
                <p key={team}>
                  <span className="team-name">
                    <TeamBadge team={team} />
                    {team}
                  </span>{" "}
                  <b>
                    {stats(goal, counts).completed} de {goal.length}
                  </b>
                </p>
              );
            })}
          </div>
        )}
      </section>
      {!progress.owned && !options && (
        <button
          className="setup-start"
          onClick={props.startSetup}
          disabled={busy}
        >
          <BookPlus size={20} /> Añadir mi colección <ChevronRight size={20} />
        </button>
      )}
      <section className="panel">
        <div className="flex items-center gap">
          <SearchBox
            value={query.text}
            onChange={(text) => setQuery({ ...query, text })}
          />
          <button
            className="square tools"
            aria-label="Filtros"
            aria-expanded={filters}
            aria-pressed={!!filtered}
            onClick={() => {
              setChoosingTeam(false);
              setOptions(false);
              setFilters(!filters);
            }}
          >
            <SlidersHorizontal size={21} />
          </button>
        </div>
        <div className="album-shortcuts">
          <button
            className="team-trigger"
            aria-expanded={choosingTeam}
            aria-controls="team-picker"
            onClick={() => {
              setFilters(false);
              setOptions(false);
              setTeamName("");
              setChoosingTeam(!choosingTeam);
            }}
          >
            {query.team ? (
              <TeamBadge team={query.team} />
            ) : (
              <Shield size={17} />
            )}
            {query.team || "Equipos"}
            <ChevronDown size={16} />
          </button>
          {query.team && (
            <button
              className="square"
              aria-label="Quitar equipo"
              onClick={() => chooseTeam()}
            >
              <X size={18} />
            </button>
          )}
          <button
            className="more"
            aria-label="Más opciones"
            aria-expanded={options}
            aria-controls="album-options"
            onClick={() => {
              setFilters(false);
              setChoosingTeam(false);
              setOptions(!options);
            }}
          >
            <Ellipsis size={22} />
          </button>
        </div>
        {options && (
          <div className="album-options" id="album-options">
            <button onClick={props.startSetup} disabled={busy}>
              <BookPlus size={20} /> Añadir mi colección
            </button>
            <button onClick={() => showBackup(true)} disabled={busy}>
              <HardDrive size={20} /> Copia de seguridad
            </button>
            <Undo {...props} kind="setup" />
            <Undo {...props} kind="import" />
          </div>
        )}
        {choosingTeam && (
          <div className="team-picker" id="team-picker">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (matches.length === 1) chooseTeam(matches[0]);
              }}
            >
              <input
                type="search"
                aria-label="Buscar equipo"
                placeholder="Buscar equipo"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setChoosingTeam(false);
                }}
              />
            </form>
            {matches.map((team) => {
              const squad = cards.filter(
                (c) => c.team === team && goalIds.has(c.id),
              );
              return (
                <button
                  key={team}
                  aria-pressed={query.team === team}
                  onClick={() => chooseTeam(team)}
                >
                  <span className="team-name">
                    <TeamBadge team={team} />
                    {team}
                  </span>
                  <span className="team-progress">
                    {squad.filter((c) => counts[c.id] > 0).length} de{" "}
                    {squad.length}
                  </span>
                </button>
              );
            })}
            {!matches.length && (
              <p className="hint">No hay equipos con ese nombre.</p>
            )}
          </div>
        )}
        {filters && (
          <div className="filters">
            {groups.map((k, i) => (
              <select
                key={k}
                aria-label={["Serie", "Categoría"][i]}
                value={query[k] || ""}
                onChange={(e) => setQuery({ ...query, [k]: e.target.value })}
              >
                <option value="">{["Serie", "Categoría"][i]}</option>
                {Array.from(
                  new Set(cards.map((c) => c[k]).filter(Boolean)),
                ).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            ))}
            <button
              aria-pressed={!!query.special}
              onClick={() => setQuery({ ...query, special: !query.special })}
            >
              Especiales
            </button>
            <button onClick={() => {
              props.sections.reset();
              setQuery({ filter: "Todos", text: "" });
            }}>
              Limpiar filtros
            </button>
          </div>
        )}
        {picker}
        <QuantityTabs
          value={query.filter}
          onChange={(filter) => setQuery({ ...query, filter })}
        />
        {album.undo.edit && <Undo {...props} kind="edit" />}
        <div className="list">
          {results.map((card) => {
            const q = counts[card.id] ?? 0;
            function edit(delta: 1 | -1) {
              return save(
                { kind: "edit", id: card.id, delta },
                card.code +
                  " · " +
                  card.name +
                  " · " +
                  (q + delta) +
                  " en tu álbum",
              );
            }
            return (
              <article
                className="card"
                key={card.id}
                aria-label={card.code + " " + card.name}
              >
                <CardInfo card={card} q={q} optional={!goalIds.has(card.id)} />
                <div className="stepper">
                  <button
                    disabled={!q || busy}
                    aria-label={"Quitar " + card.code}
                    onClick={() => edit(-1)}
                  >
                    <Minus size={19} />
                  </button>
                  <b aria-label={q + (q === 1 ? " cromo" : " cromos")}>{q}</b>
                  <button
                    disabled={busy}
                    aria-label={"Añadir " + card.code}
                    onClick={() => edit(1)}
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        {!results.length && (
          <Empty
            searched={
              !!query.text &&
              !browse(cards, counts, { filter: "Todos", text: query.text })
                .length
            }
          />
        )}
      </section>
    </>
  );
}
