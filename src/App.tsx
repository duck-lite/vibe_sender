import { startTransition, useState, type ChangeEvent } from 'react';
import { AppSidebar, type Attachment } from './components/AppSidebar';
import { ThoughtPartner } from './components/ThoughtPartner';
import { useProfessorDirectory } from './hooks/useProfessorDirectory';
import { createTimelineEvent } from './lib/timeline';
import { EditorPage } from './pages/EditorPage';
import { ProfessorDirectoryPage } from './pages/ProfessorDirectoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { TemplatesPage } from './pages/TemplatesPage';
import type { Professor, ProfessorDraft } from './types/professor';
import type { TimelineEventDraft } from './types/timeline';

type View = 'editor' | 'contacts' | 'trash' | 'templates' | 'settings';

export default function App() {
  const [view, setView] = useState<View>('editor');
  const [selectedProfessor, setSelectedProfessor] = useState<Professor | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [text, setText] = useState('');
  const [draftPrompt, setDraftPrompt] = useState('');
  const [editorSessionKey, setEditorSessionKey] = useState(0);
  const [assistantOpen, setAssistantOpen] = useState(true);
  const professorDirectory = useProfessorDirectory();

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) {
      return;
    }

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        const content = loadEvent.target?.result as string;
        setAttachments((current) => [...current, { name: file.name, content }]);
      };
      reader.readAsText(file);
    });
  };

  const handleCompose = (professor: Professor) => {
    setSelectedProfessor(professor);
    setDraftPrompt('');
    setText('');
    setEditorSessionKey((current) => current + 1);
    startTransition(() => setView('editor'));
  };

  const handleCreateProfessor = async (draft: ProfessorDraft) => {
    await professorDirectory.create(draft);
  };

  const handleUpdateProfessor = async (id: string, draft: ProfessorDraft) => {
    await professorDirectory.update(id, draft);
    if (selectedProfessor?.id === id) {
      setSelectedProfessor((current) =>
        current
          ? {
              ...current,
              ...draft,
              tags: [...draft.tags],
              updatedAt: Date.now(),
            }
          : null,
      );
    }
  };

  const handleCreateTimelineEvent = async (draft: TimelineEventDraft) => {
    await createTimelineEvent(draft);

    const professor = professorDirectory.professors.find((record) => record.id === draft.professorId);
    if (!professor) {
      return;
    }

    let nextStatus = professor.status;
    if (draft.type === 'Initial Outreach') {
      nextStatus = 'Contacted';
    } else if (draft.type === 'Follow-Up') {
      nextStatus = 'Follow-Up Due';
    } else if (draft.type === 'Reply') {
      nextStatus = 'Replied';
    }

    const nextLastContactDate =
      draft.type === 'Note'
        ? professor.lastContactDate
        : professor.lastContactDate && professor.lastContactDate > draft.eventDate
          ? professor.lastContactDate
          : draft.eventDate;

    await professorDirectory.update(professor.id, {
      name: professor.name,
      title: professor.title,
      school: professor.school,
      email: professor.email,
      homepage: professor.homepage,
      researchArea: professor.researchArea,
      status: nextStatus,
      tags: professor.tags,
      firstContactDate: professor.firstContactDate,
      lastContactDate: nextLastContactDate,
      notes: professor.notes,
    });

    if (selectedProfessor?.id === professor.id) {
      setSelectedProfessor((current) =>
        current
          ? {
              ...current,
              status: nextStatus,
              lastContactDate: nextLastContactDate,
              updatedAt: Date.now(),
            }
          : null,
      );
    }
  };

  const handleProfessorMailSent = async (id: string) => {
    const updated = await professorDirectory.markMailSent(id);
    if (selectedProfessor?.id === id && updated) {
      setSelectedProfessor(updated);
    }
  };

  return (
    <div className="min-h-screen flex bg-paper text-ink selection:bg-accent/20">
      <AppSidebar
        view={view}
        onChangeView={setView}
        attachments={attachments}
        onUploadFiles={handleFileUpload}
        onRemoveAttachment={(index) =>
          setAttachments((current) => current.filter((_, attachmentIndex) => attachmentIndex !== index))
        }
      />

      <main className="flex-1 flex flex-col overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(177,95,47,0.08),_transparent_28%),linear-gradient(180deg,#fcfbf8_0%,#f7f4ef_100%)]">
        {view === 'editor' ? (
          <EditorPage
            sessionKey={editorSessionKey}
            selectedProfessor={selectedProfessor}
            text={text}
            onChangeText={setText}
            draftPrompt={draftPrompt}
            onChangeDraftPrompt={setDraftPrompt}
            attachments={attachments}
            assistantOpen={assistantOpen}
            onToggleAssistant={() => setAssistantOpen((current) => !current)}
            onProfessorMailSent={handleProfessorMailSent}
          />
        ) : view === 'templates' ? (
          <TemplatesPage selectedProfessor={selectedProfessor} />
        ) : view === 'settings' ? (
          <SettingsPage />
        ) : (
          <ProfessorDirectoryPage
            mode={view === 'contacts' ? 'active' : 'trash'}
            professors={professorDirectory.professors}
            isLoading={professorDirectory.isLoading}
            error={professorDirectory.error}
            onCompose={handleCompose}
            onCreateProfessor={handleCreateProfessor}
            onUpdateProfessor={handleUpdateProfessor}
            onTrashProfessor={professorDirectory.moveToTrash}
            onRestoreProfessor={professorDirectory.restore}
            onPurgeProfessor={professorDirectory.purge}
            onCreateTimelineEvent={handleCreateTimelineEvent}
            onImportProfessors={professorDirectory.importRecords}
          />
        )}
      </main>

      {view === 'editor' && assistantOpen && (
        <ThoughtPartner
          draftText={text}
          draftPrompt={draftPrompt}
          selectedProfessor={selectedProfessor}
        />
      )}
    </div>
  );
}
