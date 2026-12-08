import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <p className="eyebrow text-muted-foreground">404</p>
      <h1 className="display mt-4 text-6xl md:text-7xl">
        Not <em className="text-forest">here.</em>
      </h1>
      <p className="mt-4 max-w-sm text-muted-foreground">The page you were looking for has moved or never existed.</p>
      <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-forest px-7 text-sm font-medium text-paper">Back to the store</Link>
    </div>
  );
}
