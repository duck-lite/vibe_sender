import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, FileStack, RefreshCcw, Save, Send, Sparkles, Wand2, X } from 'lucide-react';
import { PreviewSendDialog } from '../components/PreviewSendDialog';
import { useDrafts } from '../hooks/useDrafts';
import { useTemplates } from '../hooks/useTemplates';
import { renderTemplateText } from '../lib/templates';
import { generateDraft, iterateSelection, streamProactiveFeedback } from '../lib/gemini';
import { cn } from '../lib/utils';
import type { Attachment } from '../components/AppSidebar';
import type { Professor } from '../types/professor';

interface EditorPageProps {
  sessionKey: number;
  selectedProfessor: Professor | null;
  text: string;
  onChangeText: (value: string) => void;
  draftPrompt: string;
  onChangeDraftPrompt: (value: string) => void;
  attachments: Attachment[];
  onFeedback: Dispatch<SetStateAction<string[]>>;
}

export function EditorPage({
  sessionKey,
  selectedProfessor,
  text,
  onChangeText,
  draftPrompt,
  onChangeDraftPrompt,
  attachments,
  onFeedback,
}: EditorPageProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [selection, setSelection] = useState<{ start: number; end: number; text: string } | null>(null);
  const [selectionFeedback, setSelectionFeedback] = useState('');
  const [isIterating, setIsIterating] = useState(false);
  const [subject, setSubject] = useState('');
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saved'>('idle');
  const [previewOpen, setPreviewOpen] = useState(false);
  const { templates, isLoading: templatesLoading, error: templatesError } = useTemplates();
  const { drafts, isLoading: draftsLoading, error: draftsError, save: saveDraftRecord } = useDrafts();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setActiveDraftId(null);
    setActiveTemplateId(null);
    setSubject('');
    setSaveState('idle');
  }, [selectedProfessor?.id, sessionKey]);

  useEffect(() => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }

    if (text.length > 50) {
      feedbackTimerRef.current = setTimeout(async () => {
        const stream = streamProactiveFeedback(text);
        let fullFeedback = '';
        for await (const chunk of stream) {
          fullFeedback += chunk;
        }
        if (fullFeedback) {
          onFeedback((current) => [fullFeedback, ...current].slice(0, 5));
        }
      }, 5000);
    }

    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, [text, onFeedback]);

  const handleGenerate = async () => {
    if (!draftPrompt) {
      return;
    }

    setIsGenerating(true);
    try {
      const professorContext = selectedProfessor
        ? `Write to ${selectedProfessor.name} from ${selectedProfessor.school}. Research area: ${selectedProfessor.researchArea}.`
        : '';
      const draft = await generateDraft({
        prompt: `${draftPrompt}\n${professorContext}`.trim(),
        files: attachments,
      });
      if (draft) {
        onChangeText(draft);
        if (!subject) {
          setSubject(selectedProfessor ? `Prospective student interested in ${selectedProfessor.researchArea}` : 'New outreach draft');
        }
      }
    } catch (error) {
      console.error('Generation failed', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelection = () => {
    const element = textareaRef.current;
    if (!element) {
      return;
    }

    const start = element.selectionStart;
    const end = element.selectionEnd;
    const selectedText = element.value.substring(start, end);

    if (selectedText.trim()) {
      setSelection({ start, end, text: selectedText });
    } else {
      setSelection(null);
    }
  };

  const handleIterate = async () => {
    if (!selection || !selectionFeedback) {
      return;
    }

    setIsIterating(true);
    try {
      const result = await iterateSelection(selection.text, selectionFeedback, text);
      if (result) {
        const nextText = text.substring(0, selection.start) + result + text.substring(selection.end);
        onChangeText(nextText);
        setSelection(null);
        setSelectionFeedback('');
      }
    } catch (error) {
      console.error('Iteration failed', error);
    } finally {
      setIsIterating(false);
    }
  };

  const handleApplyTemplate = (templateId: string) => {
    const template = templates.find((record) => record.id === templateId);
    if (!template) {
      return;
    }

    setActiveTemplateId(template.id);
    setSubject(renderTemplateText(template.subject, selectedProfessor));
    onChangeText(renderTemplateText(template.body, selectedProfessor));
    onChangeDraftPrompt(template.description);
  };

  const handleSaveDraft = async () => {
    const trimmedBody = text.trim();
    const trimmedSubject = subject.trim();
    if (!trimmedBody && !trimmedSubject) {
      return;
    }

    const title = trimmedSubject || (selectedProfessor ? `${selectedProfessor.name} draft` : 'Untitled draft');
    const record = await saveDraftRecord(activeDraftId, {
      title,
      professorId: selectedProfessor?.id ?? null,
      templateId: activeTemplateId,
      subject: trimmedSubject,
      body: text,
      status: trimmedSubject && trimmedBody ? 'ready' : 'draft',
    });
    setActiveDraftId(record?.id ?? activeDraftId);
    setSaveState('saved');
    setTimeout(() => setSaveState('idle'), 1800);
  };

  const handleLoadDraft = (draftId: string) => {
    const draft = drafts.find((record) => record.id === draftId);
    if (!draft) {
      return;
    }

    setActiveDraftId(draft.id);
    setActiveTemplateId(draft.templateId);
    setSubject(draft.subject);
    onChangeText(draft.body);
    onChangeDraftPrompt('');
    setSaveState('idle');
  };

  return (
    <>
      <header className="h-20 border-b border-stone-200 flex items-center justify-between px-8 bg-white/70 backdrop-blur-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">Composer</p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight text-stone-900">
            {selectedProfessor ? `Drafting for ${selectedProfessor.name}` : 'New outreach draft'}
          </h2>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => void handleSaveDraft()}
            className="rounded-full border border-stone-200 px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
          >
            <span className="inline-flex items-center gap-2">
              {saveState === 'saved' ? <Check className="h-4 w-4 text-emerald-600" /> : <Save className="h-4 w-4" />}
              {saveState === 'saved' ? 'Saved' : 'Save Draft'}
            </span>
          </button>
          <button
            onClick={() => setPreviewOpen(true)}
            className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-800"
          >
            Preview Flow
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-8 py-10 md:px-14 md:py-14">
        <div className="mx-auto grid w-full max-w-7xl gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div>
            {!text && !isGenerating && (
              <section className="rounded-[2rem] border border-stone-200 bg-white/90 p-8 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">Prompt</p>
                <h1 className="mt-3 text-4xl font-serif font-medium tracking-tight text-stone-900">
                  What should the first outreach sound like?
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-stone-500">
                  Start with your intent, constraints, or selling points. You can also apply a template from the right panel first.
                </p>
                <div className="mt-8 rounded-[2rem] border border-stone-200 bg-stone-50 p-2">
                  <textarea
                    value={draftPrompt}
                    onChange={(event) => onChangeDraftPrompt(event.target.value)}
                    placeholder={
                      selectedProfessor
                        ? `Write a concise, research-focused first email to ${selectedProfessor.name}...`
                        : 'Example: draft a concise first outreach email for a professor in embodied AI.'
                    }
                    rows={5}
                    className="w-full resize-none border-none bg-transparent px-4 py-3 text-lg outline-none"
                  />
                  <div className="flex items-center justify-end border-t border-stone-200 px-3 pt-3">
                    <button
                      onClick={handleGenerate}
                      disabled={!draftPrompt || isGenerating}
                      className="flex items-center space-x-2 rounded-full bg-accent px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isGenerating ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      <span>{isGenerating ? 'Generating' : 'Generate draft'}</span>
                    </button>
                  </div>
                </div>
              </section>
            )}

            {isGenerating && (
              <div className="flex min-h-[320px] items-center justify-center">
                <div className="flex flex-col items-center space-y-4">
                  <div className="h-12 w-12 animate-spin rounded-full border-4 border-accent border-t-transparent" />
                  <p className="text-sm font-medium text-accent">Vibe is shaping the draft...</p>
                </div>
              </div>
            )}

            <div className={cn('space-y-4', !text && !isGenerating ? 'mt-8' : '')}>
              <div className="rounded-[2rem] border border-stone-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">Subject</p>
                <input
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="Email subject"
                  className="mt-3 w-full border-none bg-transparent text-2xl font-semibold tracking-tight text-stone-900 outline-none"
                />
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-stone-400">
                  <span className="rounded-full bg-stone-100 px-3 py-1 uppercase tracking-[0.18em]">
                    {selectedProfessor ? selectedProfessor.name : 'No professor selected'}
                  </span>
                  {activeTemplateId && (
                    <span className="rounded-full bg-accent/10 px-3 py-1 uppercase tracking-[0.18em] text-accent">
                      Template applied
                    </span>
                  )}
                  {activeDraftId && (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 uppercase tracking-[0.18em] text-emerald-700">
                      Saved draft
                    </span>
                  )}
                </div>
              </div>

              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={text}
                  onChange={(event) => onChangeText(event.target.value)}
                  onSelect={handleSelection}
                  placeholder="The generated or manually written email appears here."
                  className={cn(
                    'writing-area min-h-[70vh] w-full resize-none rounded-[2rem] border border-stone-200 bg-white px-8 py-8 shadow-sm outline-none transition-opacity',
                    isGenerating ? 'opacity-0 pointer-events-none absolute inset-0' : 'opacity-100',
                  )}
                />

                <AnimatePresence>
                  {selection && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute left-1/2 top-20 z-20 w-full max-w-sm -translate-x-1/2 rounded-[2rem] border border-stone-200 bg-white p-5 shadow-2xl shadow-stone-300/40"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Rewrite Selection</span>
                        <button onClick={() => setSelection(null)} className="rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="mt-4 rounded-2xl bg-stone-50 px-4 py-3 text-sm italic text-stone-500">
                        "{selection.text}"
                      </div>
                      <textarea
                        value={selectionFeedback}
                        onChange={(event) => setSelectionFeedback(event.target.value)}
                        placeholder="Example: make this more concise and more specific to the professor's lab."
                        rows={3}
                        className="mt-4 w-full resize-none rounded-2xl border border-stone-200 px-4 py-3 text-sm outline-none transition-colors focus:border-accent"
                      />
                      <button
                        onClick={handleIterate}
                        disabled={!selectionFeedback || isIterating}
                        className="mt-4 flex w-full items-center justify-center space-x-2 rounded-full bg-accent px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isIterating ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        <span>{isIterating ? 'Rewriting' : 'Apply rewrite'}</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <section className="rounded-[2rem] border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-accent/10">
                  <Wand2 className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">Templates</p>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight text-stone-900">Start from a structure</h3>
                </div>
              </div>
              {templatesError && <p className="mt-4 text-sm text-rose-700">{templatesError}</p>}
              {templatesLoading ? (
                <p className="mt-4 text-sm text-stone-400">Loading templates...</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {templates.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => handleApplyTemplate(template.id)}
                      className={cn(
                        'w-full rounded-[1.5rem] border px-4 py-4 text-left transition-colors',
                        activeTemplateId === template.id
                          ? 'border-accent bg-accent/5'
                          : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50',
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-stone-900">{template.name}</span>
                        {activeTemplateId === template.id && <Check className="h-4 w-4 text-accent" />}
                      </div>
                      <p className="mt-2 text-sm leading-6 text-stone-500">{template.description}</p>
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-[2rem] border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-stone-100">
                  <FileStack className="h-4 w-4 text-stone-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">Recent Drafts</p>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight text-stone-900">Pick up where you left off</h3>
                </div>
              </div>
              {draftsError && <p className="mt-4 text-sm text-rose-700">{draftsError}</p>}
              {draftsLoading ? (
                <p className="mt-4 text-sm text-stone-400">Loading drafts...</p>
              ) : drafts.length === 0 ? (
                <p className="mt-4 text-sm leading-6 text-stone-400">Saved drafts will appear here after the first save.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {drafts.slice(0, 6).map((draft) => (
                    <button
                      key={draft.id}
                      onClick={() => handleLoadDraft(draft.id)}
                      className={cn(
                        'w-full rounded-[1.5rem] border px-4 py-4 text-left transition-colors',
                        activeDraftId === draft.id
                          ? 'border-emerald-300 bg-emerald-50'
                          : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50',
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-stone-900">{draft.title}</span>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">{draft.status}</span>
                      </div>
                      <p className="mt-2 max-h-12 overflow-hidden text-sm leading-6 text-stone-500">{draft.subject || draft.body}</p>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>

      <PreviewSendDialog
        open={previewOpen}
        professor={selectedProfessor}
        subject={subject}
        body={text}
        onClose={() => setPreviewOpen(false)}
      />
    </>
  );
}
