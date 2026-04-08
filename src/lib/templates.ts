import { INITIAL_TEMPLATES } from '../data/seedTemplates';
import { getDesktopApi } from './desktop';
import type { Professor } from '../types/professor';
import type { MailTemplate } from '../types/template';

const STORAGE_KEY = 'vibe.templates.v1';

interface TemplateStore {
  version: 1;
  templates: MailTemplate[];
}

function readBrowserStore(): TemplateStore {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = { version: 1 as const, templates: INITIAL_TEMPLATES };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  try {
    const parsed = JSON.parse(raw) as TemplateStore;
    if (parsed.version !== 1 || !Array.isArray(parsed.templates)) {
      throw new Error('Invalid template store.');
    }
    return parsed;
  } catch {
    const seeded = { version: 1 as const, templates: INITIAL_TEMPLATES };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

export async function listTemplates() {
  const desktopApi = getDesktopApi();
  if (desktopApi) {
    return desktopApi.templates.list();
  }

  return readBrowserStore().templates.sort((left, right) => right.updatedAt - left.updatedAt);
}

export function buildTemplateVariables(professor: Professor | null) {
  return {
    prof_name: professor?.name ?? 'Professor',
    school: professor?.school ?? '[School]',
    research_area: professor?.researchArea ?? '[Research Area]',
    application_season: professor?.applicationSeason ?? '[Application Season]',
    country: professor?.country ?? '[Country]',
    title: professor?.title ?? 'Professor',
    email: professor?.email ?? '[Email]',
  };
}

export function renderTemplateText(input: string, professor: Professor | null) {
  const variables = buildTemplateVariables(professor);

  return input.replace(/\{\{\s*([a-z_]+)\s*\}\}/gi, (fullMatch, variableName: string) => {
    const value = variables[variableName as keyof typeof variables];
    return value ?? fullMatch;
  });
}
