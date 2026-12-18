import { shotTeam } from '../competition';
import Replay from './Replay';

export default async function DataPage({ searchParams }: { searchParams: Promise<{ shot?: string; t_ms?: string }> }) {
  const { shot, t_ms } = await searchParams;
  const requested = Number(shot);
  const valid = shotTeam(requested);
  const ms = Number(t_ms);
  return <Replay initialShot={valid ? requested : 23959}
    initialTime={valid && Number.isInteger(ms) && ms >= -200 && ms <= 1100 ? ms : undefined} />;
}
