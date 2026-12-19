import { shotTeam } from '../competition';
import Replay from './Replay';
import { replayTime } from './traces';

export default async function DataPage({ searchParams }: { searchParams: Promise<{ shot?: string; t_ms?: string }> }) {
  const { shot, t_ms } = await searchParams;
  const requested = Number(shot);
  const valid = shotTeam(requested);
  return <Replay initialShot={valid ? requested : 23959}
    initialTime={valid ? replayTime(t_ms) : undefined} />;
}
