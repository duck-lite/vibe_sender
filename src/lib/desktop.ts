import type { Professor, ProfessorDraft, ProfessorFilters } from '../types/professor';
import type { TimelineEvent, TimelineEventDraft } from '../types/timeline';
import type { MailTemplate } from '../types/template';
import type { MailDraft, MailDraftInput } from '../types/draft';
import type { MailAccount, MailAccountInput, SendEmailPayload, SendLog } from '../types/mail';

export interface VibeDesktopApi {
  system: {
    getRuntimeInfo: () => Promise<{
      platform: string;
      storageMode: 'desktop-json';
      version: string;
    }>;
  };
  professors: {
    list: (filters?: ProfessorFilters) => Promise<Professor[]>;
    create: (draft: ProfessorDraft) => Promise<Professor>;
    update: (id: string, draft: ProfessorDraft) => Promise<Professor>;
    trash: (id: string) => Promise<Professor>;
    restore: (id: string) => Promise<Professor>;
    purge: (id: string) => Promise<void>;
  };
  timeline: {
    list: (professorId: string) => Promise<TimelineEvent[]>;
    create: (draft: TimelineEventDraft) => Promise<TimelineEvent>;
  };
  templates: {
    list: () => Promise<MailTemplate[]>;
  };
  drafts: {
    list: () => Promise<MailDraft[]>;
    save: (id: string | null, input: MailDraftInput) => Promise<MailDraft | null>;
  };
  mailAccounts: {
    list: () => Promise<MailAccount[]>;
    save: (id: string | null, input: MailAccountInput) => Promise<MailAccount>;
  };
  mail: {
    send: (payload: SendEmailPayload) => Promise<{ ok: true }>;
    listLogs: () => Promise<SendLog[]>;
  };
}

export function getDesktopApi(): VibeDesktopApi | null {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.vibe ?? null;
}

export function isDesktopRuntime() {
  return getDesktopApi() !== null;
}
