import { SystemStatus } from '@/components/system-status';
import { storeInfo } from '@/config';
import { template } from '@/template';

export default function HomePage() {
  const { HomeView } = template;
  return <HomeView store={storeInfo} statusSlot={<SystemStatus />} />;
}
