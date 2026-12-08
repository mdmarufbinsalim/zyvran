'use client';

import { useGetHealthQuery } from '@zyvran/api-client';

/** Shows whether the web app can reach the API. Useful on staging. */
export function SystemStatus() {
  const { data, error, isLoading, refetch, isFetching } = useGetHealthQuery();

  let label = 'Checking…';
  let tone = 'bg-muted-foreground';
  if (!isLoading && error) {
    label = 'API unreachable';
    tone = 'bg-destructive';
  } else if (data) {
    label = data.status === 'ok' ? 'API online' : 'API degraded';
    tone = data.status === 'ok' ? 'bg-emerald-500' : 'bg-amber-500';
  }

  return (
    <section className="rounded-lg border p-4 text-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-medium">
          <span className={`size-2.5 rounded-full ${tone}`} />
          {label}
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          className="text-muted-foreground underline-offset-4 hover:underline"
          disabled={isFetching}
        >
          {isFetching ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>
      {data ? (
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-muted-foreground sm:grid-cols-4">
          <dt>Environment</dt>
          <dd className="text-foreground">{data.environment}</dd>
          <dt>Version</dt>
          <dd className="text-foreground">{data.version}</dd>
          <dt>Database</dt>
          <dd className="text-foreground">{data.dependencies.database.replace('_', ' ')}</dd>
          <dt>Checked</dt>
          <dd className="text-foreground">{new Date(data.time).toLocaleTimeString()}</dd>
        </dl>
      ) : null}
    </section>
  );
}
