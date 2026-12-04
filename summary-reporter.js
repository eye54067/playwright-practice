// Writes a test summary to the GitHub Actions run page
const fs = require('fs');
const path = require('path');

const LABELS = { expected: '✅ Passed', unexpected: '❌ Failed', flaky: '⚠️ Flaky', skipped: '⏭️ Skipped' };

class SummaryReporter {
  onBegin(config, suite) {
    this.suite = suite;
  }

  onEnd(result) {
    const file = process.env.GITHUB_STEP_SUMMARY;
    if (!file) return; // only on GitHub Actions

    const tests = this.suite.allTests();
    const count = (outcome) => tests.filter((t) => t.outcome() === outcome).length;

    const rows = tests.map((t) => {
      const seconds = (t.results.reduce((sum, r) => sum + r.duration, 0) / 1000).toFixed(1);
      return `| ${path.basename(t.location.file)} | ${t.title} | ${LABELS[t.outcome()]} | ${seconds}s |`;
    });

    fs.appendFileSync(file, [
      '## Playwright test summary',
      '',
      `Run status: **${result.status}**`,
      '',
      '| Total | Passed | Failed | Flaky | Skipped |',
      '|---|---|---|---|---|',
      `| ${tests.length} | ${count('expected')} | ${count('unexpected')} | ${count('flaky')} | ${count('skipped')} |`,
      '',
      '| File | Test | Result | Time |',
      '|---|---|---|---|',
      ...rows,
      '',
    ].join('\n'));
  }
}

module.exports = SummaryReporter;