module.exports = {
  testDir: 'tests',
  fullyParallel: true,
  workers: 4,
  timeout: 15000,
  expect: { timeout: 4000 },
  use: { browserName: 'chromium', viewport: { width: 360, height: 780 }, hasTouch: true, actionTimeout: 4000, contextOptions: { reducedMotion: 'reduce' } }, // las animaciones se prueban aparte
};
