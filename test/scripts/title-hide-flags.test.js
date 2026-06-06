"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { Console } = require("../../index");

function createConsoleWithFlags(flags = {}) {
  return new Console({ commandsDir: "./commands", ...flags });
}

test("default title contains core segments", () => {
  const c = createConsoleWithFlags();
  c.setVariable("title", "test-title");
  const title = c.getTitleLine();

  assert.match(title, /up:/);
  assert.match(title, /CPU:/);
  assert.match(title, /Mem:/);
  assert.doesNotMatch(title, /state:/);
  assert.doesNotMatch(title, /mouse:/);
  assert.match(title, /test-title/);
});

test("default title shows process and system CPU usage", () => {
  const c = createConsoleWithFlags();
  const title = c.getTitleLine();

  assert.match(title, /CPU: \d+\.\d%\/\d+%/);
});

test("default title shows process, system, and total memory usage", () => {
  const c = createConsoleWithFlags();
  const title = c.getTitleLine();

  assert.match(title, /Mem: \d+\.\d(?:MB|GiB|TiB)\/\d+\.\d(?:MB|GiB|TiB)\/\d+\.\d(?:MB|GiB|TiB)/);
});

test("memory usage formatting scales through GiB and TiB", () => {
  const c = createConsoleWithFlags();

  assert.equal(c.formatMemoryUsage(1024 ** 2), "1.0MB");
  assert.equal(c.formatMemoryUsage(1024 ** 3), "1.0GiB");
  assert.equal(c.formatMemoryUsage(1024 ** 4), "1.0TiB");
});

test("hideTitleName removes title name but keeps everything else", () => {
  const c = createConsoleWithFlags({ hideTitleName: true });
  c.setVariable("title", "test-title");
  const title = c.getTitleLine();

  assert.doesNotMatch(title, /test-title/);
  assert.match(title, /up:/);
  assert.match(title, /CPU:/);
  assert.match(title, /Mem:/);
  assert.doesNotMatch(title, /state:/);
  assert.doesNotMatch(title, /mouse:/);
});

test("hideTitleUptime removes uptime segment", () => {
  const c = createConsoleWithFlags({ hideTitleUptime: true });
  c.setVariable("title", "test-title");
  const title = c.getTitleLine();

  assert.doesNotMatch(title, /up:/);
  assert.match(title, /CPU:/);
  assert.match(title, /test-title/);
});

test("hideTitleCPU removes CPU segment", () => {
  const c = createConsoleWithFlags({ hideTitleCPU: true });
  const title = c.getTitleLine();

  assert.doesNotMatch(title, /CPU:/);
  assert.match(title, /up:/);
  assert.match(title, /Mem:/);
});

test("hideTitleMem removes Mem segment", () => {
  const c = createConsoleWithFlags({ hideTitleMem: true });
  const title = c.getTitleLine();

  assert.doesNotMatch(title, /Mem:/);
  assert.match(title, /CPU:/);
});

test("state segment can be enabled explicitly", () => {
  const c = createConsoleWithFlags({ hideTitleAfk: false });
  const title = c.getTitleLine();

  assert.match(title, /state:/);
});

test("hideTitleAfk removes explicitly enabled state segment", () => {
  const c = createConsoleWithFlags({ hideTitleAfk: true, hideTitleMouse: false });
  const title = c.getTitleLine();

  assert.doesNotMatch(title, /state:/);
  assert.match(title, /mouse:/);
});

test("mouse segment can be enabled explicitly", () => {
  const c = createConsoleWithFlags({ hideTitleMouse: false });
  const title = c.getTitleLine();

  assert.match(title, /mouse:/);
});

test("hideTitleMouse removes explicitly enabled mouse segment", () => {
  const c = createConsoleWithFlags({ hideTitleAfk: false, hideTitleMouse: true });
  const title = c.getTitleLine();

  assert.doesNotMatch(title, /mouse:/);
  assert.match(title, /state:/);
});

test("all hideTitle flags together leave only spinner", () => {
  const c = createConsoleWithFlags({
    hideTitleName: true,
    hideTitleUptime: true,
    hideTitleCPU: true,
    hideTitleMem: true,
    hideTitleAfk: true,
    hideTitleMouse: true
  });
  const title = c.getTitleLine();

  assert.match(title, /^\[.\]$/);
});
