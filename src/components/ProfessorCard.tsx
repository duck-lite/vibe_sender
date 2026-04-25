import {
  ExternalLink,
  Globe,
  Mail,
  PencilLine,
  RefreshCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { cn } from '../lib/utils';
import type { Professor } from '../types/professor';

interface ProfessorCardProps {
  professor: Professor;
  mode: 'active' | 'trash';
  onCompose?: (professor: Professor) => void;
  onEdit?: (professor: Professor) => void;
  onViewDetails?: (professor: Professor) => void;
  onTrash?: (id: string) => void;
  onRestore?: (id: string) => void;
  onPurge?: (id: string) => void;
}

const STATUS_STYLES: Record<string, string> = {
  Pending: 'bg-stone-100 text-stone-600',
  Drafting: 'bg-amber-50 text-amber-700',
  Contacted: 'bg-sky-50 text-sky-700',
  'Follow-Up Due': 'bg-orange-50 text-orange-700',
  Replied: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-rose-50 text-rose-700',
};

export function ProfessorCard({
  professor,
  mode,
  onCompose,
  onEdit,
  onViewDetails,
  onTrash,
  onRestore,
  onPurge,
}: ProfessorCardProps) {
  const { getStatusLabel, t } = useI18n();

  return (
    <article className="group rounded-[2rem] border border-stone-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-stone-200/70">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">{professor.title || t('professorFallback')}</p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-stone-900">{professor.name}</h3>
          <p className="mt-1 text-sm text-stone-500">{professor.school || t('schoolNotSet')}</p>
        </div>
        <span className={cn('rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em]', STATUS_STYLES[professor.status])}>
          {getStatusLabel(professor.status)}
        </span>
      </div>

      <div className="mt-5 space-y-2 text-sm text-stone-600">
        <p>{professor.researchArea || t('researchAreaNotSet')}</p>
        <p className="truncate">{professor.email || t('emailNotSet')}</p>
        <p>{professor.firstContactDate ? t('firstContactOn', { date: professor.firstContactDate }) : t('noFirstContactDate')}</p>
        <p>{professor.lastContactDate ? t('lastContactOn', { date: professor.lastContactDate }) : t('noLastContactDate')}</p>
        {professor.homepage && (
          <a
            href={professor.homepage}
            target="_blank"
            rel="noreferrer"
            className="inline-flex max-w-full items-center gap-2 text-accent hover:underline"
          >
            <Globe className="h-4 w-4 shrink-0" />
            <span className="truncate">{professor.homepage}</span>
          </a>
        )}
      </div>

      {professor.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {professor.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-stone-100 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-stone-500"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-5 border-t border-stone-100 pt-4">
        {mode === 'active' ? (
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => onCompose?.(professor)}
              className="flex items-center space-x-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-800"
            >
              <Mail className="w-4 h-4" />
              <span>{t('compose')}</span>
            </button>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onEdit?.(professor)}
                className="rounded-full p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                title={t('edit')}
              >
                <PencilLine className="w-4 h-4" />
              </button>
              <button
                onClick={() => onTrash?.(professor.id)}
                className="rounded-full p-2 text-stone-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                title={t('moveToRecycleBin')}
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onViewDetails?.(professor)}
                className="rounded-full p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                title={t('details')}
              >
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => onRestore?.(professor.id)}
              className="flex items-center space-x-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
            >
              <RefreshCcw className="w-4 h-4" />
              <span>{t('restore')}</span>
            </button>
            <button
              onClick={() => onPurge?.(professor.id)}
              className="flex items-center space-x-2 rounded-full bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100"
            >
              <XCircle className="w-4 h-4" />
              <span>{t('delete')}</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
