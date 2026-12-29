import { expect, test } from '@playwright/test';
import { KINDS } from './pages';

/** Most a first visit may download, in kilobytes after compression. Raise one only on purpose. */
const BUDGET = { document: 45, script: 20, stylesheet: 8, font: 28, total: 70 };

for (const path of KINDS) {
  test(`${path} is light and quick`, async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    // A mid-range phone: about four times slower than this computer, on a slow 4G connection.
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
    const kinds = new Map<string, string>();
    const bytes: Record<string, number> = { total: 0 };
    cdp.on('Network.responseReceived', (e) => kinds.set(e.requestId, e.type.toLowerCase()));
    cdp.on('Network.loadingFinished', (e) => {
      const kind = kinds.get(e.requestId) ?? 'other';
      bytes[kind] = (bytes[kind] ?? 0) + e.encodedDataLength / 1024;
      bytes.total += e.encodedDataLength / 1024;
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path, { waitUntil: 'networkidle' });
    for (const [kind, most] of Object.entries(BUDGET)) expect(bytes[kind] ?? 0, `${kind} kilobytes`).toBeLessThanOrEqual(most);
    const seen = await page.evaluate(() => new Promise<{ paint: number; shift: number }>((done) => {
      const got = { paint: 0, shift: 0 };
      new PerformanceObserver((list) => { for (const e of list.getEntries()) got.paint = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => { for (const e of list.getEntries() as (PerformanceEntry & { value: number })[]) got.shift += e.value; }).observe({ type: 'layout-shift', buffered: true });
      setTimeout(() => done(got), 300);
    }));
    // Google's "good" limits are 2.5 seconds and 0.1.
    expect(seen.paint).toBeGreaterThan(0);
    expect(seen.paint, 'largest contentful paint').toBeLessThan(2500);
    expect(seen.shift, 'layout shift').toBeLessThan(0.05);
  });
}
