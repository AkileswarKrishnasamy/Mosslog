import { useMemo, useState } from 'react';
import { buildHeatmapGrid, computeStats, formatDisplayDate } from '../lib/date';

const WEEKDAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

export default function Heatmap({ reflections, selectedDate, onSelectDate }) {
  const [hoveredCell, setHoveredCell] = useState(null);

  const { columns, monthLabels } = useMemo(
    () => buildHeatmapGrid(reflections),
    [reflections]
  );

  const stats = useMemo(() => computeStats(reflections), [reflections]);

  const monthByWeek = useMemo(() => {
    const map = new Map();
    for (const item of monthLabels) {
      map.set(item.weekIndex, item.label);
    }
    return map;
  }, [monthLabels]);

  function describeCell(cell) {
    const noun = cell.count === 1 ? 'reflection' : 'reflections';
    return `${cell.count} ${noun} on ${formatDisplayDate(cell.date)}`;
  }

  return (
    <section className="card" aria-label="Reflection activity heatmap">
      <div className="card-header">
        <div>
          <h2 className="section-title">Consistency</h2>
          <p className="section-subtitle">
            Click any day to filter reflections; darker green means more entries.
          </p>
        </div>

        <div className="stats-row">
          <div className="stat-item">
            <span className="stat-value">{stats.totalReflections}</span>
            <span className="stat-label">Reflections</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{stats.activeDays}</span>
            <span className="stat-label">Active days</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{stats.currentStreak}d</span>
            <span className="stat-label">Streak</span>
          </div>
        </div>
      </div>

      <div className="heatmap-scroll">
        <div className="heatmap-wrapper">
          <div className="heatmap-months" aria-hidden="true">
            <span />
            {columns.map((_, weekIndex) => (
              <span key={weekIndex}>{monthByWeek.get(weekIndex) || ''}</span>
            ))}
          </div>

          <div className="heatmap-body">
            <div className="heatmap-weekdays" aria-hidden="true">
              {WEEKDAY_LABELS.map((label, idx) => (
                <span key={idx}>{label}</span>
              ))}
            </div>

            <div className="heatmap-grid" role="grid" aria-label="Past 52 weeks">
              {columns.map((week, weekIdx) => (
                <div key={weekIdx} className="heatmap-week">
                  {week.map((cell) => {
                    const isSelected = selectedDate === cell.date;
                    const label = describeCell(cell);
                    return (
                      <button
                        key={cell.date}
                        type="button"
                        disabled={cell.isFuture}
                        className={`heat-cell heat-level-${cell.level}${
                          cell.isFuture ? ' future' : ''
                        }${isSelected ? ' selected' : ''}`}
                        title={cell.isFuture ? '' : label}
                        aria-label={cell.isFuture ? undefined : label}
                        onMouseEnter={() => !cell.isFuture && setHoveredCell(cell)}
                        onMouseLeave={() => setHoveredCell(null)}
                        onFocus={() => !cell.isFuture && setHoveredCell(cell)}
                        onBlur={() => setHoveredCell(null)}
                        onClick={() =>
                          onSelectDate(selectedDate === cell.date ? null : cell.date)
                        }
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="heatmap-footer">
        <span>
          {hoveredCell
            ? describeCell(hoveredCell)
            : selectedDate
              ? `Showing reflections for ${formatDisplayDate(selectedDate)}`
              : 'Past 52 weeks'}
        </span>

        <div className="heatmap-legend" aria-label="Intensity legend">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span key={lvl} className={`legend-swatch heat-level-${lvl}`} />
          ))}
          <span>More</span>
        </div>
      </div>
    </section>
  );
}
