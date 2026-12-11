import { Trash2, X } from 'lucide-react';
import { formatDisplayDate } from '../lib/date';

export default function ReflectionList({
  reflections,
  categories,
  selectedDate,
  selectedCategoryId,
  onClearDate,
  onSelectCategory,
  onDeleteReflection,
}) {
  const categoryById = new Map(categories.map((c) => [c.id, c.name]));

  const filtered = reflections.filter((item) => {
    if (selectedDate && item.reflection_date !== selectedDate) return false;
    if (selectedCategoryId && item.category_id !== selectedCategoryId) return false;
    return true;
  });

  const activeCategoryName = selectedCategoryId
    ? categoryById.get(selectedCategoryId)
    : null;

  return (
    <section className="card" aria-label="Reflections history">
      <div className="filter-bar">
        <div>
          <h2 className="section-title">Entries</h2>
          <p className="section-subtitle">
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'} shown
          </p>
        </div>

        <div className="active-filters">
          {selectedDate && (
            <span className="filter-tag">
              {formatDisplayDate(selectedDate)}
              <button
                type="button"
                onClick={onClearDate}
                aria-label="Clear date filter"
              >
                <X size={13} />
              </button>
            </span>
          )}

          {activeCategoryName && (
            <span className="filter-tag">
              {activeCategoryName}
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                aria-label="Clear category filter"
              >
                <X size={13} />
              </button>
            </span>
          )}
        </div>
      </div>

      {categories.length > 0 && (
        <div className="category-pills" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className={`pill${selectedCategoryId === null ? ' active' : ''}`}
            onClick={() => onSelectCategory(null)}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`pill${selectedCategoryId === cat.id ? ' active' : ''}`}
              onClick={() =>
                onSelectCategory(selectedCategoryId === cat.id ? null : cat.id)
              }
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="empty-state">
          {selectedDate || selectedCategoryId
            ? 'No reflections match the current filter.'
            : 'No reflections yet. Write your first one above.'}
        </div>
      ) : (
        <div className="reflection-list">
          {filtered.map((item) => {
            const catName = item.category_id ? categoryById.get(item.category_id) : null;
            return (
              <article key={item.id} className="reflection-item">
                <div className="reflection-meta">
                  <div className="reflection-meta-left">
                    <span className="reflection-date-label">
                      {formatDisplayDate(item.reflection_date)}
                    </span>
                    {catName && (
                      <span className="reflection-category-badge">{catName}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    title="Delete reflection"
                    aria-label="Delete reflection"
                    onClick={() => onDeleteReflection(item.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <p className="reflection-content">{item.content}</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
