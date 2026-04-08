import { INITIAL_PROFESSORS } from '../data/seed';
import { getDesktopApi } from './desktop';
import type { Professor, ProfessorDraft, ProfessorFilters } from '../types/professor';

const STORAGE_KEY = 'vibe.professors.v1';

interface ProfessorStore {
  version: 1;
  professors: Professor[];
}

function normalizeDraft(draft: ProfessorDraft): ProfessorDraft {
  return {
    ...draft,
    name: draft.name.trim(),
    title: draft.title.trim(),
    school: draft.school.trim(),
    email: draft.email.trim(),
    country: draft.country.trim(),
    researchArea: draft.researchArea.trim(),
    applicationSeason: draft.applicationSeason.trim(),
    notes: draft.notes.trim(),
    tags: draft.tags.map((tag) => tag.trim()).filter(Boolean),
  };
}

function filterProfessors(professors: Professor[], filters: ProfessorFilters = {}) {
  const query = filters.query?.trim().toLowerCase();

  return professors
    .filter((professor) => (filters.includeDeleted ? true : !professor.deletedAt))
    .filter((professor) => {
      if (!query) {
        return true;
      }

      return [
        professor.name,
        professor.title,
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
        .includes(query);
    })
    .sort((left, right) => right.updatedAt - left.updatedAt);
}

function readBrowserStore(): ProfessorStore {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = { version: 1 as const, professors: INITIAL_PROFESSORS };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  try {
    const parsed = JSON.parse(raw) as ProfessorStore;
    if (parsed.version !== 1 || !Array.isArray(parsed.professors)) {
      throw new Error('Invalid professor store.');
    }
    return parsed;
  } catch {
    const seeded = { version: 1 as const, professors: INITIAL_PROFESSORS };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

function writeBrowserStore(professors: Professor[]) {
  const next: ProfessorStore = {
    version: 1,
    professors,
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

function createProfessorRecord(draft: ProfessorDraft): Professor {
  const normalized = normalizeDraft(draft);
  const now = Date.now();

  return {
    id: crypto.randomUUID(),
    ...normalized,
    createdAt: now,
    updatedAt: now,
  };
}

export async function listProfessors(filters: ProfessorFilters = {}) {
  const desktopApi = getDesktopApi();
  if (desktopApi) {
    return desktopApi.professors.list(filters);
  }

  return filterProfessors(readBrowserStore().professors, filters);
}

export async function createProfessor(draft: ProfessorDraft) {
  const desktopApi = getDesktopApi();
  if (desktopApi) {
    return desktopApi.professors.create(normalizeDraft(draft));
  }

  const nextProfessor = createProfessorRecord(draft);
  const current = readBrowserStore();
  writeBrowserStore([nextProfessor, ...current.professors]);
  return nextProfessor;
}

export async function updateProfessor(id: string, draft: ProfessorDraft) {
  const desktopApi = getDesktopApi();
  if (desktopApi) {
    return desktopApi.professors.update(id, normalizeDraft(draft));
  }

  const current = readBrowserStore();
  const normalized = normalizeDraft(draft);
  const nextProfessors = current.professors.map((professor) =>
    professor.id === id
      ? {
          ...professor,
          ...normalized,
          updatedAt: Date.now(),
        }
      : professor,
  );
  writeBrowserStore(nextProfessors);
  return nextProfessors.find((professor) => professor.id === id)!;
}

export async function trashProfessor(id: string) {
  const desktopApi = getDesktopApi();
  if (desktopApi) {
    return desktopApi.professors.trash(id);
  }

  const current = readBrowserStore();
  const deletedAt = Date.now();
  const nextProfessors = current.professors.map((professor) =>
    professor.id === id
      ? {
          ...professor,
          deletedAt,
          updatedAt: deletedAt,
        }
      : professor,
  );
  writeBrowserStore(nextProfessors);
  return nextProfessors.find((professor) => professor.id === id)!;
}

export async function restoreProfessor(id: string) {
  const desktopApi = getDesktopApi();
  if (desktopApi) {
    return desktopApi.professors.restore(id);
  }

  const current = readBrowserStore();
  const nextProfessors = current.professors.map((professor) =>
    professor.id === id
      ? {
          ...professor,
          deletedAt: undefined,
          updatedAt: Date.now(),
        }
      : professor,
  );
  writeBrowserStore(nextProfessors);
  return nextProfessors.find((professor) => professor.id === id)!;
}

export async function purgeProfessor(id: string) {
  const desktopApi = getDesktopApi();
  if (desktopApi) {
    await desktopApi.professors.purge(id);
    return;
  }

  const current = readBrowserStore();
  writeBrowserStore(current.professors.filter((professor) => professor.id !== id));
}
