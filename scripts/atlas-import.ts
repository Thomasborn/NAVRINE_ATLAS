import { importFolder } from '../src/intelligence/folder';
import { settingsSchema } from '../src/intelligence/model';

// npm run import:folder -- <directory> --authorized [--collection Name]
async function main() {
  const args = process.argv.slice(2);
  const at = args.indexOf('--collection');
  const collection = at < 0 ? 'Navrine' : args.splice(at, 2)[1];
  const root = args.find((a) => !a.startsWith('--'));
  if (!root || !collection || !args.includes('--authorized')) {
    console.error(
      'Usage: npm run import:folder -- <directory> --authorized [--collection Name]\n' +
        '--authorized confirms you may process this media privately. Jobs start with the manual provider.',
    );
    process.exitCode = 2;
    return;
  }
  const results = await importFolder(root, collection, settingsSchema.parse({}), (r) =>
    console.log(r.status.padEnd(7), r.post, r.note),
  );
  const n = (s: string) => results.filter((r) => r.status === s).length;
  console.log(`${n('added')} added, ${n('known')} already indexed, ${n('failed')} failed`);
  if (n('failed')) process.exitCode = 1;
}
main().catch((e) => {
  console.error('Import stopped.', e instanceof Error ? e.message : '');
  process.exitCode = 1;
});
