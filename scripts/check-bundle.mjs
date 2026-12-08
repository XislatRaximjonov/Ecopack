// Run after `next build`: fails when the page's gzip JS goes over budget.
import { measureBundle, checkBudget } from './bundle-budget.mjs';

const BUDGET = { initialKb: 150, withThreeKb: 450 };
const m = measureBundle('.next');
console.log(`initial JS: ${m.initialKb.toFixed(1)} KB gzip (budget ${BUDGET.initialKb})`);
console.log(`JS with 3D: ${m.withThreeKb.toFixed(1)} KB gzip (budget ${BUDGET.withThreeKb})`);
const over = checkBudget(m, BUDGET);
if (over.length) {
  for (const o of over) console.error(`over budget: ${o}`);
  process.exit(1);
}
