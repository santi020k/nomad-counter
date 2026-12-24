const { ci } = require('./lighthouserc.cjs')

// Without a preset, Lighthouse emulates a mid-range phone on a slow connection.
module.exports = {
  ci: {
    collect: { ...ci.collect, settings: {} },
    assert: {
      assertions: { ...ci.assert.assertions, 'categories:performance': ['error', { minScore: 0.9 }] }
    }
  }
}
