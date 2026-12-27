import { useState } from "react";
import type { Card } from "../domain/catalog";

export function SlotLabel({ card }: { card: Card }) {
  if (card.group && /^[A-Z]/.test(card.code))
    return <span className="named-slot">{card.name}<small>{card.code}</small></span>;
  return card.code;
}

export function ClubPicker({ cards, club, choose, tap, compact, counts = {} }: {
  cards: Card[];
  club?: string;
  choose: (value?: string) => void;
  tap: (card: Card) => void;
  compact?: boolean;
  counts?: Record<string, number>;
}) {
  const squads = new Map<string, string>();
  for (const card of cards) if (card.club) squads.set(card.club, card.team);
  if (!squads.size) return null;
  return (
    <div className="club-picker">
      <div className="row">
        <strong>{club ? squads.get(club) : "Elige un equipo"}</strong>
        {club && <button className="link" onClick={() => choose()}>{compact ? "Cambiar equipo" : "Quitar equipo"}</button>}
      </div>
      {(!compact || !club) && <div className="club-keys">
        {[...squads].map(([key, name]) => (
          <button key={key} title={name} aria-label={name} aria-pressed={key === club}
            onClick={() => choose(key)}>{key}</button>
        ))}
      </div>}
      {club && <div className="club-keys digits">
        {cards.filter(c => c.club === club).map(card => (
          <button key={card.id} onClick={() => tap(card)}
            aria-label={card.team + " " + card.code} className={counts[card.id] ? "marked" : ""}>
            {card.code}
            {!!counts[card.id] && <small>×{counts[card.id]}</small>}
          </button>
        ))}
      </div>}
    </div>
  );
}

export function useSections(cards: Card[], onChange: () => void) {
  const [section, setSection] = useState("");
  function choose(value: string) {
    if (section === value) return;
    setSection(value);
    onChange();
  }
  const groups = [...new Set(cards.map(c => c.group).filter(Boolean))];
  const visible = groups.length && section ? cards.filter(c => c.group === section) : cards;
  const picker = groups.length ? (
    <label className="section-picker">Sección
      <select value={section} onChange={event => choose(event.target.value)}>
        <option value="">Todas las secciones</option>
        {groups.map(name => <option key={name}>{name}</option>)}
      </select>
    </label>
  ) : null;
  return { visible, picker, reset: () => choose("") };
}
