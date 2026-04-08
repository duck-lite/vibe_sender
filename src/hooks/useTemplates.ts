import { useEffect, useState } from 'react';
import { listTemplates } from '../lib/templates';
import type { MailTemplate } from '../types/template';

export function useTemplates() {
  const [templates, setTemplates] = useState<MailTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const records = await listTemplates();
        setTemplates(records);
        setError(null);
      } catch (loadError) {
        console.error(loadError);
        setError('Unable to load templates.');
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  return {
    templates,
    isLoading,
    error,
  };
}
