import { useDeferredValue, useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { ProfessorCard } from '../components/ProfessorCard';
import { ProfessorFormDialog } from '../components/ProfessorFormDialog';
import { ProfessorTimelineDrawer } from '../components/ProfessorTimelineDrawer';
import { useTimeline } from '../hooks/useTimeline';
import type { Professor, ProfessorDraft } from '../types/professor';
import type { TimelineEventDraft } from '../types/timeline';

interface ProfessorDirectoryPageProps {
  mode: 'active' | 'trash';
  professors: Professor[];
  isLoading: boolean;
  error: string | null;
  onCompose: (professor: Professor) => void;
  onCreateProfessor: (draft: ProfessorDraft) => Promise<void>;
  onUpdateProfessor: (id: string, draft: ProfessorDraft) => Promise<void>;
  onTrashProfessor: (id: string) => Promise<void>;
  onRestoreProfessor: (id: string) => Promise<void>;
  onPurgeProfessor: (id: string) => Promise<void>;
  onCreateTimelineEvent: (draft: TimelineEventDraft) => Promise<void>;
}

export function ProfessorDirectoryPage({
  mode,
  professors,
  isLoading,
  error,
  onCompose,
  onCreateProfessor,
  onUpdateProfessor,
  onTrashProfessor,
  onRestoreProfessor,
  onPurgeProfessor,
  onCreateTimelineEvent,
}: ProfessorDirectoryPageProps) {
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProfessor, setEditingProfessor] = useState<Professor | null>(null);
  const [detailProfessor, setDetailProfessor] = useState<Professor | null>(null);
  const deferredSearch = useDeferredValue(search);
  const timeline = useTimeline(detailProfessor?.id ?? null);

  const visibleProfessors = useMemo(() => {
    const normalized = deferredSearch.trim().toLowerCase();
    return professors
      .filter((professor) => (mode === 'active' ? !professor.deletedAt : Boolean(professor.deletedAt)))
      .filter((professor) => {
        if (!normalized) {
          return true;
        }

        return [
          professor.name,
          professor.school,
          professor.email,
          professor.country,
          professor.researchArea,
          professor.applicationSeason,
          professor.notes,
          professor.tags.join(' '),
        ]
          .join(' ')
          .toLowerCase()
          .includes(normalized);
      });
  }, [deferredSearch, mode, professors]);

  const openCreateDialog = () => {
    setEditingProfessor(null);
    setDialogOpen(true);
  };

  const openEditDialog = (professor: Professor) => {
    setEditingProfessor(professor);
    setDialogOpen(true);
  };

  const handleSubmit = async (draft: ProfessorDraft, professorId?: string) => {
    if (professorId) {
      await onUpdateProfessor(professorId, draft);
      return;
    }
    await onCreateProfessor(draft);
  };

  const title = mode === 'active' ? 'Professor Directory' : 'Recycle Bin';
  const subtitle =
    mode === 'active'
      ? 'Manage outreach targets, statuses, and next follow-up dates with persistent local storage.'
      : 'Recently removed records stay here until you restore them or delete them permanently.';

  return (
    <div className="flex-1 overflow-y-auto px-8 py-8 md:px-12">
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">{mode === 'active' ? 'Data Layer' : 'Safety Net'}</p>
            <h1 className="mt-3 text-4xl font-serif font-medium tracking-tight text-stone-900">{title}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-stone-500">{subtitle}</p>
          </div>
          {mode === 'active' && (
            <button
              onClick={openCreateDialog}
              className="inline-flex items-center justify-center space-x-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-stone-800"
            >
              <Plus className="w-4 h-4" />
              <span>Add Professor</span>
            </button>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-4 rounded-[2rem] border border-stone-200 bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 w-4 h-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, school, email, research area, or tag..."
              className="w-full rounded-full border border-stone-200 bg-stone-50 px-11 py-3 text-sm outline-none transition-colors focus:border-accent"
            />
          </div>
          <div className="rounded-full bg-stone-100 px-4 py-2 text-sm font-medium text-stone-500">
            {visibleProfessors.length} record{visibleProfessors.length === 1 ? '' : 's'}
          </div>
        </div>

        {error && <div className="mt-6 rounded-3xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">{error}</div>}

        {isLoading ? (
          <div className="mt-8 rounded-[2rem] border border-dashed border-stone-200 bg-white px-6 py-16 text-center text-sm text-stone-400">
            Loading professor records...
          </div>
        ) : visibleProfessors.length === 0 ? (
          <div className="mt-8 rounded-[2rem] border border-dashed border-stone-200 bg-white px-6 py-16 text-center">
            <p className="text-lg font-medium text-stone-700">
              {mode === 'active' ? 'No professors match the current filters.' : 'Recycle bin is empty.'}
            </p>
            <p className="mt-2 text-sm text-stone-400">
              {mode === 'active'
                ? 'Create the first professor record to start building the local dataset.'
                : 'Deleted professor records will appear here until permanently removed.'}
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleProfessors.map((professor) => (
              <ProfessorCard
                key={professor.id}
                professor={professor}
                mode={mode}
                onCompose={onCompose}
                onEdit={openEditDialog}
                onViewDetails={setDetailProfessor}
                onTrash={(id) => void onTrashProfessor(id)}
                onRestore={(id) => void onRestoreProfessor(id)}
                onPurge={(id) => void onPurgeProfessor(id)}
              />
            ))}
          </div>
        )}
      </div>

      <ProfessorFormDialog
        open={dialogOpen}
        professor={editingProfessor}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
      />

      <ProfessorTimelineDrawer
        professor={detailProfessor}
        open={Boolean(detailProfessor)}
        events={timeline.events}
        isLoading={timeline.isLoading}
        error={timeline.error}
        onClose={() => setDetailProfessor(null)}
        onCreateEvent={async (draft) => {
          await onCreateTimelineEvent(draft);
          await timeline.refresh();
        }}
      />
    </div>
  );
}
