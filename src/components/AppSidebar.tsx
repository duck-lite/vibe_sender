import type { ChangeEvent } from 'react';
import {
  FileStack,
  FileText,
  History,
  Plus,
  Settings,
  Trash2,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { cn } from '../lib/utils';

type View = 'editor' | 'contacts' | 'trash' | 'templates' | 'settings';

export interface Attachment {
  name: string;
  content: string;
}

interface AppSidebarProps {
  view: View;
  onChangeView: (view: View) => void;
  attachments: Attachment[];
  onUploadFiles: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemoveAttachment: (index: number) => void;
}

export function AppSidebar({
  view,
  onChangeView,
  attachments,
  onUploadFiles,
  onRemoveAttachment,
}: AppSidebarProps) {
  const { t } = useI18n();

  return (
    <aside className="w-72 border-r border-stone-200 bg-white/70 flex flex-col p-5 space-y-6 backdrop-blur-md">
      <div className="flex items-center space-x-3 px-2">
        <div className="w-10 h-10 rounded-2xl bg-ink text-white flex items-center justify-center shadow-lg shadow-stone-900/15">
          <Wand2 className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">{t('appName')}</p>
          <p className="text-lg font-semibold tracking-tight">{t('appSubtitle')}</p>
        </div>
      </div>
      <nav className="space-y-1">
        <button
          onClick={() => onChangeView('editor')}
          className={cn(
            'w-full flex items-center justify-between rounded-2xl px-4 py-3 text-left transition-colors',
            view === 'editor' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100',
          )}
        >
          <span className="flex items-center space-x-3">
            <FileText className="w-4 h-4" />
            <span className="font-medium">{t('composer')}</span>
          </span>
          <History className={cn('w-4 h-4', view === 'editor' ? 'text-stone-300' : 'text-stone-400')} />
        </button>
        <button
          onClick={() => onChangeView('contacts')}
          className={cn(
            'w-full flex items-center space-x-3 rounded-2xl px-4 py-3 text-left transition-colors',
            view === 'contacts' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100',
          )}
        >
          <Users className="w-4 h-4" />
          <span className="font-medium">{t('professors')}</span>
        </button>
        <button
          onClick={() => onChangeView('trash')}
          className={cn(
            'w-full flex items-center space-x-3 rounded-2xl px-4 py-3 text-left transition-colors',
            view === 'trash' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100',
          )}
        >
          <Trash2 className="w-4 h-4" />
          <span className="font-medium">{t('recycleBin')}</span>
        </button>
        <button
          onClick={() => onChangeView('templates')}
          className={cn(
            'w-full flex items-center space-x-3 rounded-2xl px-4 py-3 text-left transition-colors',
            view === 'templates' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100',
          )}
        >
          <FileStack className="w-4 h-4" />
          <span className="font-medium">{t('templates')}</span>
        </button>
        <button
          onClick={() => onChangeView('settings')}
          className={cn(
            'w-full flex items-center space-x-3 rounded-2xl px-4 py-3 text-left transition-colors',
            view === 'settings' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100',
          )}
        >
          <Settings className="w-4 h-4" />
          <span className="font-medium">{t('settings')}</span>
        </button>
      </nav>

      <section className="space-y-3">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">{t('contextFiles')}</h3>
          <span className="text-xs text-stone-400">{attachments.length}</span>
        </div>
        <div className="space-y-2">
          {attachments.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="group flex items-center justify-between rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm"
            >
              <span className="truncate text-stone-600">{file.name}</span>
              <button
                onClick={() => onRemoveAttachment(index)}
                className="rounded-full p-1 text-stone-400 opacity-0 transition-opacity hover:bg-white hover:text-red-500 group-hover:opacity-100"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          <label className="flex cursor-pointer items-center justify-center space-x-2 rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-3 py-4 text-sm text-stone-500 transition-colors hover:border-accent hover:text-accent">
            <Plus className="w-4 h-4" />
            <span>{t('addReferenceFile')}</span>
            <input type="file" multiple className="hidden" onChange={onUploadFiles} />
          </label>
        </div>
      </section>

      <div className="mt-auto rounded-3xl bg-stone-900 p-4 text-white">
        <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">
          <Settings className="w-4 h-4" />
          <span>{t('phase1')}</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-stone-200">
          {t('phase1Desc')}
        </p>
      </div>
    </aside>
  );
}
