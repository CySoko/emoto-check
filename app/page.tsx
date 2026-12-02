import laws from '@/data/laws.json';
import type { StateLaw } from '@/lib/types';
import HomeClient from './components/HomeClient';

export default function Home() {
  const states = (laws as StateLaw[])
    .map((l) => ({ code: l.state, name: l.state_name, verified: l.verified }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return <HomeClient states={states} />;
}
