module.exports = {
  testDir: 'tests',
  fullyParallel: true,
  workers: 4,
  use: { browserName: 'chromium', viewport: { width: 360, height: 780 }, hasTouch: true },
};
