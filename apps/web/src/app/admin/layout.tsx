import type { ReactNode } from 'react';

/**
 * Admin panel. Not part of the template system (SPEC.md section 4).
 * TODO: protect with middleware once auth exists (staff/admin roles only).
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 border-r bg-muted/40 p-4">
        <div className="mb-6 font-semibold">Zyvran Admin</div>
        <nav className="space-y-1 text-sm text-muted-foreground">
          {['Dashboard', 'Orders', 'Products', 'Categories', 'Inventory', 'Payments', 'Settings'].map((item) => (
            <div key={item} className="rounded px-2 py-1.5">
              {item}
            </div>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
