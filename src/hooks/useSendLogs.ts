import { useEffect, useState } from 'react';
import { listSendLogs } from '../lib/mail';
import type { SendLog } from '../types/mail';

export function useSendLogs() {
  const [logs, setLogs] = useState<SendLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setIsLoading(true);
    try {
      const records = await listSendLogs();
      setLogs(records);
      setError(null);
    } catch (loadError) {
      console.error(loadError);
      setError('Unable to load send logs.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  return {
    logs,
    isLoading,
    error,
    refresh,
  };
}
