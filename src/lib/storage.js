import { supabase } from './supabase';
import { addDays, toLocalDateString } from './date';

const LOCAL_STORAGE_KEY = 'mosslog.local.v1';

const DEFAULT_CATEGORY_NAMES = ['Gratitude', 'Growth', 'Mindfulness'];

function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function seedLocalState() {
  const today = toLocalDateString();
  const categories = DEFAULT_CATEGORY_NAMES.map((name) => ({
    id: makeId(),
    name,
    created_at: new Date().toISOString(),
  }));

  const reflections = [
    {
      id: makeId(),
      content: 'Took a slow walk without my phone and noticed how quiet the morning felt.',
      reflection_date: today,
      category_id: categories[2].id,
      created_at: new Date().toISOString(),
    },
    {
      id: makeId(),
      content: 'Shipped the first rough version of a small idea instead of overthinking it.',
      reflection_date: addDays(today, -1),
      category_id: categories[1].id,
      created_at: new Date().toISOString(),
    },
    {
      id: makeId(),
      content: 'Grateful for an unhurried dinner and a good conversation.',
      reflection_date: addDays(today, -3),
      category_id: categories[0].id,
      created_at: new Date().toISOString(),
    },
    {
      id: makeId(),
      content: 'Wrote down three priorities before opening any tabs.',
      reflection_date: addDays(today, -3),
      category_id: categories[1].id,
      created_at: new Date().toISOString(),
    },
  ];

  return { categories, reflections };
}

function readLocalState() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      const seeded = seedLocalState();
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return {
      categories: Array.isArray(parsed.categories) ? parsed.categories : [],
      reflections: Array.isArray(parsed.reflections) ? parsed.reflections : [],
    };
  } catch {
    return seedLocalState();
  }
}

function writeLocalState(state) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
}

function createLocalStore() {
  return {
    async loadAll() {
      const state = readLocalState();
      return {
        categories: [...state.categories].sort((a, b) => a.name.localeCompare(b.name)),
        reflections: [...state.reflections].sort((a, b) => {
          if (a.reflection_date !== b.reflection_date) {
            return b.reflection_date.localeCompare(a.reflection_date);
          }
          return b.created_at.localeCompare(a.created_at);
        }),
      };
    },

    async addCategory(rawName) {
      const name = rawName.trim();
      if (!name) throw new Error('Category name cannot be empty.');
      const state = readLocalState();
      const existing = state.categories.find(
        (c) => c.name.trim().toLowerCase() === name.toLowerCase()
      );
      if (existing) return existing;

      const created = {
        id: makeId(),
        name,
        created_at: new Date().toISOString(),
      };
      state.categories.push(created);
      writeLocalState(state);
      return created;
    },

    async addReflection({ content, reflection_date, category_id }) {
      const trimmed = content.trim();
      if (!trimmed) throw new Error('Reflection cannot be empty.');
      const state = readLocalState();
      const created = {
        id: makeId(),
        content: trimmed,
        reflection_date,
        category_id: category_id || null,
        created_at: new Date().toISOString(),
      };
      state.reflections.unshift(created);
      writeLocalState(state);
      return created;
    },

    async deleteReflection(id) {
      const state = readLocalState();
      state.reflections = state.reflections.filter((r) => r.id !== id);
      writeLocalState(state);
    },
  };
}

function createSupabaseStore(userId) {
  return {
    async loadAll() {
      const [catRes, refRes] = await Promise.all([
        supabase.from('categories').select('id, name, created_at').order('name', { ascending: true }),
        supabase
          .from('reflections')
          .select('id, content, reflection_date, category_id, created_at')
          .order('reflection_date', { ascending: false })
          .order('created_at', { ascending: false }),
      ]);

      if (catRes.error) throw catRes.error;
      if (refRes.error) throw refRes.error;

      let categories = catRes.data || [];

      // Offer gentle starter categories on a brand-new account
      if (categories.length === 0 && (refRes.data || []).length === 0) {
        const starterRows = DEFAULT_CATEGORY_NAMES.map((name) => ({
          user_id: userId,
          name,
        }));
        const { data: seededCats } = await supabase
          .from('categories')
          .insert(starterRows)
          .select('id, name, created_at');
        if (seededCats) {
          categories = seededCats.sort((a, b) => a.name.localeCompare(b.name));
        }
      }

      return {
        categories,
        reflections: refRes.data || [],
      };
    },

    async addCategory(rawName) {
      const name = rawName.trim();
      if (!name) throw new Error('Category name cannot be empty.');

      const { data: existingList, error: fetchError } = await supabase
        .from('categories')
        .select('id, name, created_at');
      if (fetchError) throw fetchError;

      const match = (existingList || []).find(
        (c) => c.name.trim().toLowerCase() === name.toLowerCase()
      );
      if (match) return match;

      const { data, error } = await supabase
        .from('categories')
        .insert({ user_id: userId, name })
        .select('id, name, created_at')
        .single();

      if (error) throw error;
      return data;
    },

    async addReflection({ content, reflection_date, category_id }) {
      const trimmed = content.trim();
      if (!trimmed) throw new Error('Reflection cannot be empty.');

      const { data, error } = await supabase
        .from('reflections')
        .insert({
          user_id: userId,
          content: trimmed,
          reflection_date,
          category_id: category_id || null,
        })
        .select('id, content, reflection_date, category_id, created_at')
        .single();

      if (error) throw error;
      return data;
    },

    async deleteReflection(id) {
      const { error } = await supabase.from('reflections').delete().eq('id', id);
      if (error) throw error;
    },
  };
}

export function getReflectionStore(mode, userId) {
  if (mode === 'supabase' && supabase && userId) {
    return createSupabaseStore(userId);
  }
  return createLocalStore();
}
