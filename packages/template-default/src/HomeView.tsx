import type { HomeViewProps } from '@zyvran/template-contract';
import { Button } from './components/ui/button';

export function HomeView({ store, statusSlot }: HomeViewProps) {
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">{store.name}</h1>
        {store.tagline ? <p className="text-lg text-muted-foreground">{store.tagline}</p> : null}
        <div className="flex gap-3">
          <Button>Start shopping</Button>
          <Button variant="outline">Browse categories</Button>
        </div>
      </section>
      {statusSlot}
    </div>
  );
}
