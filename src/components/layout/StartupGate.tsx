import { useCallback, useEffect, useState } from 'react';
import { getDb } from '../../db/client';
import { useDataStore } from '../../store/dataStore';
import { useT } from '../../i18n/useT';
import { Button } from '../shared/Button';

type Status = 'loading' | 'ready' | 'error';

/** Opens the database and loads languages before showing the app, so a failure never looks like empty data. */
export function StartupGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [message, setMessage] = useState('');
  const t = useT();

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      await getDb();
      await useDataStore.getState().fetchLanguages();
      const { error } = useDataStore.getState();
      if (error) throw error;
      setStatus('ready');
    } catch (e) {
      console.error('Startup load failed:', e);
      setMessage(String(e));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (status === 'ready') return <>{children}</>;

  // The SQL plugin drops its migrations after the first attempt, so a second load would
  // skip them and open a database with the wrong structure. Don't offer Retry for those.
  const isMigrationError = /migration/i.test(message);

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-3 bg-white dark:bg-gray-900 p-6 text-center">
      {status === 'loading' ? (
        <p className="text-gray-500 dark:text-gray-400">{t.loadingData}</p>
      ) : (
        <>
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-50">{t.loadFailed}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {isMigrationError ? t.migrationFailedHint : t.loadFailedHint}
          </p>
          <code className="max-w-xl break-words text-xs text-red-600">{message}</code>
          {!isMigrationError && <Button onClick={load}>{t.retry}</Button>}
        </>
      )}
    </div>
  );
}
