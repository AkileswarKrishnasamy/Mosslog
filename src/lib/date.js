/**
 * Local date helpers using YYYY-MM-DD strings to avoid timezone off-by-one bugs.
 */

export function toLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(dateStr, offset) {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + offset);
  return toLocalDateString(d);
}

export function formatDisplayDate(dateStr) {
  const d = parseLocalDate(dateStr);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr) {
  const d = parseLocalDate(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Maps reflection count for a day into a 0..4 intensity level (higher = darker).
 */
export function getHeatmapLevel(count) {
  if (!count || count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count === 3) return 3;
  return 4;
}

/**
 * Builds a rolling week-column grid (Sunday -> Saturday) ending on the week containing `endDateStr`.
 */
export function buildHeatmapGrid(reflections, endDateStr = toLocalDateString(), weeks = 52) {
  const countsByDate = new Map();
  for (const item of reflections) {
    const key = item.reflection_date;
    countsByDate.set(key, (countsByDate.get(key) || 0) + 1);
  }

  const endDate = parseLocalDate(endDateStr);
  const endDayOfWeek = endDate.getDay(); // 0 = Sun, 6 = Sat
  const gridEnd = new Date(endDate);
  gridEnd.setDate(endDate.getDate() + (6 - endDayOfWeek));

  const totalDays = weeks * 7;
  const gridStart = new Date(gridEnd);
  gridStart.setDate(gridEnd.getDate() - (totalDays - 1));

  const columns = [];
  const monthLabels = [];
  let lastMonth = -1;

  for (let w = 0; w < weeks; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(gridStart);
      cellDate.setDate(gridStart.getDate() + w * 7 + d);
      const dateStr = toLocalDateString(cellDate);
      const isFuture = dateStr > endDateStr;
      const count = isFuture ? 0 : countsByDate.get(dateStr) || 0;

      if (d === 0 && !isFuture) {
        const month = cellDate.getMonth();
        if (month !== lastMonth) {
          monthLabels.push({
            weekIndex: w,
            label: cellDate.toLocaleDateString('en-US', { month: 'short' }),
          });
          lastMonth = month;
        }
      }

      days.push({
        date: dateStr,
        count,
        level: getHeatmapLevel(count),
        isFuture,
      });
    }
    columns.push(days);
  }

  return { columns, monthLabels, countsByDate };
}

/**
 * Computes calm summary metrics from reflections.
 */
export function computeStats(reflections, todayStr = toLocalDateString()) {
  const uniqueDates = new Set(reflections.map((r) => r.reflection_date));

  let streak = 0;
  let cursor = uniqueDates.has(todayStr) ? todayStr : addDays(todayStr, -1);

  while (uniqueDates.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return {
    totalReflections: reflections.length,
    activeDays: uniqueDates.size,
    currentStreak: streak,
  };
}
