import type { Metadata } from 'next';
import { TrackContainer } from '@/containers/track-container';

export const metadata: Metadata = { title: 'Track an order' };

export default function TrackPage() {
  return <TrackContainer />;
}
