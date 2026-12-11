import { useCallback, useEffect, useMemo, useState } from 'react';
import { LogOut } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { getReflectionStore } from './lib/storage';
import AuthView from './components/AuthView';
import BrandLogo from './components/BrandLogo';
import ReflectionComposer from './components/ReflectionComposer';
import Heatmap from './components/Heatmap';
import ReflectionList from './components/ReflectionList';

export default function App() {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [localPreview, setLocalPreview] = useState(!isSupabaseConfigured);

  const [categories, setCategories] = useState([]);
  const [reflections, setReflections] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session ?? null);
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      setAuthReady(true);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const mode = isSupabaseConfigured && session ? 'supabase' : 'local';
  const userId = session?.user?.id || null;

  const store = useMemo(() => getReflectionStore(mode, userId), [mode, userId]);

  const refreshData = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const result = await store.loadAll();
      setCategories(result.categories);
      setReflections(result.reflections);
    } catch (err) {
      setDataError(err.message || 'Failed to load your reflections.');
    } finally {
      setLoadingData(false);
    }
  }, [store]);

  const isAuthenticatedView =
    (isSupabaseConfigured && Boolean(session)) || (!isSupabaseConfigured && localPreview);

  useEffect(() => {
    if (!isAuthenticatedView) return;
    refreshData();
  }, [isAuthenticatedView, refreshData]);

  async function handleAddCategory(name) {
    const created = await store.addCategory(name);
    setCategories((prev) => {
      if (prev.some((c) => c.id === created.id)) return prev;
      return [...prev, created].sort((a, b) => a.name.localeCompare(b.name));
    });
    return created;
  }

  async function handleSaveReflection(payload) {
    const created = await store.addReflection(payload);
    setReflections((prev) =>
      [created, ...prev].sort((a, b) => {
        if (a.reflection_date !== b.reflection_date) {
          return b.reflection_date.localeCompare(a.reflection_date);
        }
        return b.created_at.localeCompare(a.created_at);
      })
    );
  }

  async function handleDeleteReflection(id) {
    await store.deleteReflection(id);
    setReflections((prev) => prev.filter((r) => r.id !== id));
  }

  async function handleSignOut() {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      setLocalPreview(false);
    }
  }

  if (!authReady) {
    return (
      <div className="auth-page">
        <p className="section-subtitle">Loading Mosslog...</p>
      </div>
    );
  }

  if (!isAuthenticatedView) {
    return <AuthView onEnterLocalMode={() => setLocalPreview(true)} />;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <BrandLogo size={26} />
            <h1 className="brand-name">Mosslog</h1>
            <span className="brand-tagline">daily reflection</span>
          </div>

          <div className="topbar-actions">
            {mode === 'local' ? (
              <span className="mode-pill">Local Preview</span>
            ) : (
              <span className="user-email">{session?.user?.email}</span>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleSignOut}
            >
              <LogOut size={15} aria-hidden="true" />
              {mode === 'local' ? 'Exit preview' : 'Sign out'}
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {dataError && <div className="alert alert-error">{dataError}</div>}

        <ReflectionComposer
          categories={categories}
          activeDate={selectedDate}
          onAddCategory={handleAddCategory}
          onSaveReflection={handleSaveReflection}
        />

        <Heatmap
          reflections={reflections}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />

        {loadingData ? (
          <div className="card">
            <p className="section-subtitle">Loading reflections...</p>
          </div>
        ) : (
          <ReflectionList
            reflections={reflections}
            categories={categories}
            selectedDate={selectedDate}
            selectedCategoryId={selectedCategoryId}
            onClearDate={() => setSelectedDate(null)}
            onSelectCategory={setSelectedCategoryId}
            onDeleteReflection={handleDeleteReflection}
          />
        )}
      </main>
    </div>
  );
}
