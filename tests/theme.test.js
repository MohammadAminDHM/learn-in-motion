const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('light palette is explicitly applied when dark mode is off', () => {
  const css = fs.readFileSync(path.join(__dirname, '../src/styles/style.css'), 'utf8');
  assert.ok(/body:not\(\.dark\)\s*\{[^}]*--bg:\s*#f/i.test(css));
  assert.ok(/body:not\(\.dark\)\s+\.scene\s*\{[^}]*background:/i.test(css));
});

test('GPU quiz submit button keeps readable contrast and disabled styling in dark mode', () => {
  const css = fs.readFileSync(path.join(__dirname, '../src/styles/style.css'), 'utf8');
  const rule = css.match(/\.dark\s+\.knowledge-check\s+button\s*\{([^}]*)\}/i)?.[1];
  assert.ok(rule, 'dark mode needs an explicit quiz-button rule');
  const foreground = rule.match(/color:\s*(#[\da-f]{6})/i)?.[1];
  const background = rule.match(/background:\s*(#[\da-f]{6})/i)?.[1];
  assert.ok(foreground && background, 'foreground and background must use explicit contrast-tested colors');
  const luminance = hex => {
    const channels = hex.slice(1).match(/../g).map(channel => parseInt(channel, 16) / 255);
    const [r, g, b] = channels.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  assert.ok((values[0] + 0.05) / (values[1] + 0.05) >= 4.5, 'button text needs WCAG AA contrast');
  assert.match(css, /\.dark\s+\.knowledge-check\s+button:disabled\s*\{[^}]*opacity:\s*1/i);
});
