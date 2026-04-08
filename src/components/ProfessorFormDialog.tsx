import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { PROFESSOR_STATUSES, type Professor, type ProfessorDraft } from '../types/professor';

interface ProfessorFormDialogProps {
  open: boolean;
  professor: Professor | null;
  onClose: () => void;
  onSubmit: (draft: ProfessorDraft, professorId?: string) => Promise<void>;
}

const EMPTY_DRAFT: ProfessorDraft = {
  name: '',
  title: '',
  school: '',
  email: '',
  country: '',
  researchArea: '',
  applicationSeason: '2026 Fall',
  status: 'Pending',
  tags: [],
  notes: '',
  followUpDate: '',
  lastContactDate: '',
};

export function ProfessorFormDialog({ open, professor, onClose, onSubmit }: ProfessorFormDialogProps) {
  const [draft, setDraft] = useState<ProfessorDraft>(EMPTY_DRAFT);
  const [tagInput, setTagInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (professor) {
      setDraft({
        name: professor.name,
        title: professor.title,
        school: professor.school,
        email: professor.email,
        country: professor.country,
        researchArea: professor.researchArea,
        applicationSeason: professor.applicationSeason,
        status: professor.status,
        tags: professor.tags,
        notes: professor.notes,
        followUpDate: professor.followUpDate,
        lastContactDate: professor.lastContactDate,
      });
      setTagInput(professor.tags.join(', '));
    } else {
      setDraft(EMPTY_DRAFT);
      setTagInput('');
    }
  }, [open, professor]);

  if (!open) {
    return null;
  }

  const updateField = <K extends keyof ProfessorDraft>(key: K, value: ProfessorDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await onSubmit(
        {
          ...draft,
          tags: tagInput
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean),
        },
        professor?.id,
      );
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-stone-950/40 px-6 py-10 backdrop-blur-sm">
      <div className="w-full max-w-4xl rounded-[2rem] bg-white shadow-2xl shadow-stone-900/10">
        <div className="flex items-center justify-between border-b border-stone-100 px-8 py-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">
              {professor ? 'Edit Professor' : 'Add Professor'}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
              {professor ? professor.name : 'New outreach target'}
            </h2>
          </div>
          <button onClick={onClose} className="rounded-full p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 px-8 py-6 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-stone-600">Name</span>
            <input
              required
              value={draft.name}
              onChange={(event) => updateField('name', event.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-stone-600">Title</span>
            <input
              value={draft.title}
              onChange={(event) => updateField('title', event.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-stone-600">School</span>
            <input
              value={draft.school}
              onChange={(event) => updateField('school', event.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-stone-600">Email</span>
            <input
              type="email"
              value={draft.email}
              onChange={(event) => updateField('email', event.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-stone-600">Country / Region</span>
            <input
              value={draft.country}
              onChange={(event) => updateField('country', event.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-stone-600">Application Season</span>
            <input
              value={draft.applicationSeason}
              onChange={(event) => updateField('applicationSeason', event.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
            />
          </label>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-stone-600">Research Area</span>
            <input
              value={draft.researchArea}
              onChange={(event) => updateField('researchArea', event.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-stone-600">Status</span>
            <select
              value={draft.status}
              onChange={(event) => updateField('status', event.target.value as ProfessorDraft['status'])}
              className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
            >
              {PROFESSOR_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-stone-600">Tags</span>
            <input
              value={tagInput}
              onChange={(event) => setTagInput(event.target.value)}
              placeholder="Dream School, Vision, Priority"
              className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-stone-600">Follow-Up Date</span>
            <input
              type="date"
              value={draft.followUpDate}
              onChange={(event) => updateField('followUpDate', event.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-stone-600">Last Contact Date</span>
            <input
              type="date"
              value={draft.lastContactDate}
              onChange={(event) => updateField('lastContactDate', event.target.value)}
              className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
            />
          </label>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-stone-600">Notes</span>
            <textarea
              value={draft.notes}
              onChange={(event) => updateField('notes', event.target.value)}
              rows={5}
              className="w-full resize-none rounded-3xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
            />
          </label>

          <div className="md:col-span-2 flex items-center justify-end gap-3 border-t border-stone-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-stone-200 px-5 py-2.5 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : professor ? 'Save Changes' : 'Create Professor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
