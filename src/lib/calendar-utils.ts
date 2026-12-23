export function getMonthGridCells(year: number, month0: number, firstDayOfWeek: number) {
  const startDay = (new Date(year, month0, 1).getDay() - firstDayOfWeek + 7) % 7;
  const daysInMonth = new Date(year, month0 + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(startDay).fill(null), ...Array.from({length: daysInMonth}, (_,i)=>i+1)];
  while (cells.length % 7 !== 0) cells.push(null);
  return { startDay, daysInMonth, cells, weeks: cells.length / 7 };
}

export function isoWeekNumber(year: number, month0: number, day: number): number {
  const d = new Date(Date.UTC(year, month0, day));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}
