import { SystemStatus } from '@/components/system-status';

export default function AdminHomePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="text-muted-foreground">Admin features arrive in later milestones.</p>
      <SystemStatus />
    </div>
  );
}
