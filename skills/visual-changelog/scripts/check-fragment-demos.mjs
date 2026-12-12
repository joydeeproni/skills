// Run in CI on the changelog fragments a pull request adds:
//   node check-fragment-demos.mjs $(git diff --name-only --diff-filter=A origin/main...HEAD -- <fragments dir>)
import { readFileSync } from 'node:fs';


// A fragment that announces a feature must say whether What's new shows a scene for it.
function missingDemoDecision(fragment) {
  return (
    Array.isArray(fragment?.items) &&
    fragment.items.some((item) => item?.type === 'feature') &&
    fragment.demo === undefined
  );
}

const undecided = process.argv
  .slice(2)
  .filter((file) => missingDemoDecision(JSON.parse(readFileSync(file, 'utf8'))));

if (undecided.length > 0) {
  console.log(
    '::error::A changelog fragment announces a feature but does not say whether What’s new shows a scene for it.',
  );
  for (const file of undecided) console.log(`  ${file}`);
  console.log('');
  console.log(
    'Add "demo": "<scene id>" with a scene from /whats-new, or "demo": false when there is nothing to show.',
  );
  console.log('');
  process.exit(1);
}
