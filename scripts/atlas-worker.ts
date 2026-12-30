import { setTimeout as sleep } from 'node:timers/promises';
import { tick } from '../src/intelligence/engine';

async function main() {
  do {
    const id = await tick();
    if (id) console.log(new Date().toISOString(), id);
    else await sleep(2500);
  } while (!process.argv.includes('--once'));
}
main().catch(() => {
  console.error('Atlas worker stopped. Check database access and environment.');
  process.exitCode = 1;
});
