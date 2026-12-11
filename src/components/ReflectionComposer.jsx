import { useEffect, useState } from 'react';
import { Calendar, Plus } from 'lucide-react';
import { toLocalDateString } from '../lib/date';

export default function ReflectionComposer({
  categories,
  activeDate,
  onAddCategory,
  onSaveReflection,
}) {
  const [content, setContent] = useState('');
  const [date, setDate] = useState(activeDate || toLocalDateString());
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (activeDate) {
      setDate(activeDate);
    }
  }, [activeDate]);

  async function handleCreateCategory(e) {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    setError('');
    try {
      const created = await onAddCategory(trimmed);
      setSelectedCategoryId(created.id);
      setNewCategoryName('');
      setAddingCategory(false);
    } catch (err) {
      setError(err.message || 'Could not add category.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      setError('Write a short reflection before saving.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onSaveReflection({
        content: trimmed,
        reflection_date: date,
        category_id: selectedCategoryId,
      });
      setContent('');
    } catch (err) {
      setError(err.message || 'Could not save reflection.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card" aria-label="New reflection">
      <form onSubmit={handleSubmit}>
        <div className="composer-top">
          <div>
            <h2 className="section-title">Today&apos;s reflection</h2>
            <p className="section-subtitle">Capture a moment, lesson, or thought.</p>
          </div>

          <label className="date-field">
            <Calendar size={15} aria-hidden="true" />
            <input
              type="date"
              className="date-input"
              aria-label="Reflection date"
              value={date}
              max={toLocalDateString()}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
        </div>

        <textarea
          className="reflection-textarea"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What stood out today? What are you carrying forward?"
          aria-label="Reflection text"
        />

        <div className="category-section">
          <span className="category-label">Category</span>
          <div className="category-pills">
            {categories.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`pill${isSelected ? ' active' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedCategoryId(isSelected ? null : cat.id)
                  }
                >
                  {cat.name}
                </button>
              );
            })}

            {addingCategory ? (
              <span className="inline-category-form">
                <input
                  type="text"
                  className="inline-category-input"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCreateCategory(e);
                    } else if (e.key === 'Escape') {
                      setAddingCategory(false);
                      setNewCategoryName('');
                    }
                  }}
                  placeholder="Category name..."
                  maxLength={40}
                  autoFocus
                  aria-label="New category name"
                />
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleCreateCategory}
                >
                  Add
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setAddingCategory(false);
                    setNewCategoryName('');
                  }}
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="pill pill-add"
                onClick={() => setAddingCategory(true)}
              >
                <Plus size={13} aria-hidden="true" />
                Add category
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginTop: 12, marginBottom: 0 }}>
            {error}
          </div>
        )}

        <div className="composer-footer">
          <span className="composer-hint">
            Multiple reflections on the same day deepen the heatmap shade.
          </span>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving || !content.trim()}
          >
            {saving ? 'Saving...' : 'Save reflection'}
          </button>
        </div>
      </form>
    </section>
  );
}
