import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { buildHeatmapGrid, computeStats, getHeatmapLevel } from '../lib/date';
import App from '../App';

describe('date and heatmap utilities', () => {
  it('maps reflection counts to darker intensity levels', () => {
    expect(getHeatmapLevel(0)).toBe(0);
    expect(getHeatmapLevel(1)).toBe(1);
    expect(getHeatmapLevel(2)).toBe(2);
    expect(getHeatmapLevel(3)).toBe(3);
    expect(getHeatmapLevel(7)).toBe(4);
  });

  it('aggregates reflections by date and computes streak', () => {
    const reflections = [
      { id: '1', reflection_date: '2026-12-11' },
      { id: '2', reflection_date: '2026-12-11' },
      { id: '3', reflection_date: '2026-12-10' },
    ];
    const grid = buildHeatmapGrid(reflections, '2026-12-11', 4);
    expect(grid.countsByDate.get('2026-12-11')).toBe(2);
    expect(grid.countsByDate.get('2026-12-10')).toBe(1);

    const stats = computeStats(reflections, '2026-12-11');
    expect(stats).toEqual({
      totalReflections: 3,
      activeDays: 2,
      currentStreak: 2,
    });
  });
});

describe('Mosslog app core flow', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('lets a user add a category on the go and save a dated reflection', async () => {
    render(<App />);

    // Wait for initial seeded data to load
    await screen.findByText(/Today's reflection/i);

    // Add a new category on the go
    fireEvent.click(screen.getByRole('button', { name: /add category/i }));
    const categoryInput = screen.getByLabelText(/new category name/i);
    fireEvent.change(categoryInput, { target: { value: 'Reading' } });
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }));

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Reading' }).length).toBeGreaterThan(0);
    });

    // Enter reflection text and attach a specific date
    const dateInput = screen.getByLabelText(/reflection date/i);
    fireEvent.change(dateInput, { target: { value: '2026-12-09' } });

    const textarea = screen.getByLabelText(/reflection text/i);
    fireEvent.change(textarea, {
      target: { value: 'Finished a chapter on calm software design.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /save reflection/i }));

    await screen.findByText('Finished a chapter on calm software design.');
  });
});
