// Device-local calendar days. Adding a calendar day also works across DST.
export function calendarDay(date: Date, offset: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
}

export function startOfWeek(date: Date) {
  return calendarDay(date, -((date.getDay() + 6) % 7));
}
