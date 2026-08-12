import { expect, test } from '@playwright/test';
import { completeCase } from './helpers/flow.js';

const WIDTHS = [320, 375, 414, 768, 960];
const VIEWPORT_HEIGHT = 900;
const LOCAL_ORIGIN = 'http://127.0.0.1:4173';
const FONT_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);
const FONT_PROBES = {
  'Barlow Condensed': '900 16px "Barlow Condensed"',
  Geist: '400 16px "Geist"',
  'JetBrains Mono': '700 16px "JetBrains Mono"',
};
const KEY_CONTAINERS = [
  '.security-banner',
  '.bureau-header',
  '#case-file',
  '.case-cover',
  '.case-phase',
  '.evidence-sheet',
  '.scan-frame',
  '.scan-readout',
  '.exhibit-strip',
  'fieldset',
  '.jail-actions',
  '.protest-actions',
  '.deliberation',
  '.verdict',
  '.certificate-card',
  '.sincere-ending',
];

const diagnosticsByPage = new WeakMap();

test.beforeEach(async ({ page }) => {
  const diagnostics = [];
  diagnosticsByPage.set(page, diagnostics);

  page.on('pageerror', (error) => diagnostics.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    /* Third-party font hiccups are covered by the fontState assertion below,
     * which fails loudly if a face genuinely did not render. */
    if ([...FONT_HOSTS].some((host) => message.location().url.includes(host))) return;
    diagnostics.push(`console.error: ${message.text()}`);
  });
});

test.afterEach(async ({ page }) => {
  const diagnostics = diagnosticsByPage.get(page) ?? [];
  expect(diagnostics, diagnostics.join('\n')).toEqual([]);
});

async function installDeterministicNetworkGuard(page) {
  const network = { fontRequests: [], failedFontRequests: [], unexpectedExternalRequests: [] };

  page.on('request', (request) => {
    const url = new URL(request.url());
    if (FONT_HOSTS.has(url.hostname)) network.fontRequests.push(url.href);
  });
  page.on('requestfailed', (request) => {
    const url = new URL(request.url());
    if (FONT_HOSTS.has(url.hostname)) {
      network.failedFontRequests.push(`${url.href} (${request.failure()?.errorText ?? 'unknown failure'})`);
    }
  });

  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    const isLocal = url.origin === LOCAL_ORIGIN;
    const isApprovedFontRequest = FONT_HOSTS.has(url.hostname);
    const isNetworkRequest = url.protocol === 'http:' || url.protocol === 'https:';

    if (!isNetworkRequest || isLocal || isApprovedFontRequest) {
      await route.continue();
      return;
    }

    network.unexpectedExternalRequests.push(url.href);
    await route.abort('blockedbyclient');
  });

  return network;
}

async function waitForDeterministicFonts(page, width, network) {
  await page.evaluate(async () => document.fonts.ready);
  const fontState = await page.evaluate((probes) => {
    const normalizeFamily = (family) => family.replace(/["']/g, '').trim();
    const faces = [...document.fonts].map((face) => ({
      family: normalizeFamily(face.family),
      status: face.status,
      style: face.style,
      weight: face.weight,
    }));
    const loaded = Object.fromEntries(Object.entries(probes).map(([family, probe]) => [
      family,
      document.fonts.check(probe)
        && faces.some((face) => face.family === family && face.status === 'loaded'),
    ]));

    return {
      loaded,
      loadedFaces: faces.filter((face) => face.status === 'loaded' && face.family in probes),
      computedFamilies: {
        display: getComputedStyle(document.querySelector('h1')).fontFamily,
        body: getComputedStyle(document.body).fontFamily,
        outlierBanner: getComputedStyle(document.querySelector('.security-banner')).fontFamily,
        outlierStamp: getComputedStyle(document.querySelector('.case-stamp')).fontFamily,
        metadata: getComputedStyle(document.querySelector('.case-label')).fontFamily,
        control: getComputedStyle(document.querySelector('[data-open-case]')).fontFamily,
      },
    };
  }, FONT_PROBES);

  console.log(`[responsive-fonts] width=${width} ${JSON.stringify(fontState)}`);
  expect(network.unexpectedExternalRequests, 'only local assets and approved Google font hosts may load').toEqual([]);
  /* Logged, not asserted: a retried request that eventually succeeds is fine,
   * and `fontState.loaded` below is the assertion that actually matters. */
  if (network.failedFontRequests.length > 0) {
    console.log(`[responsive-fonts] retried/failed font requests: ${JSON.stringify(network.failedFontRequests)}`);
  }
  expect(fontState.loaded, `intended web-font state at ${width}px`).toEqual({
    'Barlow Condensed': true,
    Geist: true,
    'JetBrains Mono': true,
  });
  expect(fontState.computedFamilies.outlierBanner).toContain('JetBrains Mono');
  expect(fontState.computedFamilies.outlierStamp).toContain('JetBrains Mono');
  expect(fontState.computedFamilies.metadata).not.toContain('JetBrains Mono');
  expect(fontState.computedFamilies.control).not.toContain('JetBrains Mono');

  return fontState;
}

async function loadInitialCase(page, width) {
  await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
  /* Narrative beats are JavaScript-timed; the calm path settles them at once
   * so layout measurement and visual baselines stay deterministic. */
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const network = await installDeterministicNetworkGuard(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  const fonts = await waitForDeterministicFonts(page, width, network);
  await expect(page.locator('#case-file')).toHaveAttribute('data-enhanced', 'true');
  return { fonts, network };
}

async function completeCaseAndSettle(page) {
  await completeCase(page);
  /* Reveal every censor bar so the widest possible text is measured. Each
   * press renames its own button, so always take the first one still left
   * rather than index-bound handles from a stale `.all()`. */
  const declassify = page.getByRole('button', { name: 'Declassify', exact: true });
  for (let remaining = await declassify.count(); remaining > 0; remaining -= 1) {
    await declassify.first().click();
  }
  await expect(declassify).toHaveCount(0);
  await expect(page.locator('#case-file > :last-child')).toHaveAttribute('id', 'sincere-ending');
  await expect(page.locator('#sincere-ending :is(a, button, input, select, textarea, [tabindex])')).toHaveCount(0);
}

async function measureLayout(page) {
  return page.evaluate((keyContainers) => {
    const tolerance = 1;
    const targetTolerance = 0.01;
    const documentElement = document.documentElement;
    const viewportWidth = documentElement.clientWidth;
    const isVisible = (element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none'
        && style.visibility !== 'hidden'
        && rect.width > 0
        && rect.height > 0;
    };
    const identify = (element) => {
      const tag = element.tagName.toLowerCase();
      const id = element.id ? `#${element.id}` : '';
      const classes = [...element.classList].map((name) => `.${name}`).join('');
      const text = element.textContent.trim().replace(/\s+/g, ' ').slice(0, 64);
      return `${tag}${id}${classes}${text ? ` "${text}"` : ''}`;
    };
    const rectData = (element) => {
      const rect = element.getBoundingClientRect();
      return {
        selector: identify(element),
        left: Number(rect.left.toFixed(2)),
        right: Number(rect.right.toFixed(2)),
        top: Number(rect.top.toFixed(2)),
        bottom: Number(rect.bottom.toFixed(2)),
        width: Number(rect.width.toFixed(2)),
        height: Number(rect.height.toFixed(2)),
      };
    };
    const outsideInlineBoundary = (rect) => (
      rect.left < -tolerance || rect.right > viewportWidth + tolerance
    );
    const lineCount = (element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const rects = [...range.getClientRects()]
        .filter((rect) => rect.width > 0 && rect.height > 0)
        .sort((left, right) => left.top - right.top);
      const lines = [];
      for (const rect of rects) {
        const line = lines.find((candidate) => rect.top < candidate.bottom && rect.bottom > candidate.top);
        if (line) {
          line.top = Math.min(line.top, rect.top);
          line.bottom = Math.max(line.bottom, rect.bottom);
        } else {
          lines.push({ top: rect.top, bottom: rect.bottom });
        }
      }
      return lines.length;
    };

    const readable = [...document.querySelectorAll('h1, h2, h3, legend, dt, dd, label, button, a, p, li')]
      .filter(isVisible);
    const clippedReadable = [];
    for (const element of readable) {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      const range = document.createRange();
      range.selectNodeContents(element);
      const textOutside = [...range.getClientRects()]
        .filter((textRect) => textRect.width > 0 && textRect.height > 0)
        .some(outsideInlineBoundary);
      const clipsIntrinsicContent = ['clip', 'hidden'].includes(style.overflowX)
        && element.scrollWidth > element.clientWidth + tolerance;
      if (outsideInlineBoundary(rect) || textOutside || clipsIntrinsicContent) {
        clippedReadable.push({
          ...rectData(element),
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth,
          overflowX: style.overflowX,
          textOutside,
        });
      }
    }

    const targets = [...document.querySelectorAll('a[href], button, fieldset label')]
      .filter(isVisible)
      .map(rectData);
    const targetFailures = targets.filter((target) => (
      target.width < 44 - targetTolerance || target.height < 44 - targetTolerance
    ));
    const bureauMarkElement = document.querySelector('.bureau-mark');
    const bureauMarkStyle = getComputedStyle(bureauMarkElement);
    const bureauMark = {
      ...rectData(bureauMarkElement),
      clientHeight: bureauMarkElement.clientHeight,
      scrollHeight: bureauMarkElement.scrollHeight,
      fontSize: bureauMarkStyle.fontSize,
      lineHeight: bureauMarkStyle.lineHeight,
    };

    const interactiveLabels = [...document.querySelectorAll('a[href], button, fieldset label > span')]
      .filter(isVisible)
      .map((element) => ({
        selector: identify(element),
        lines: lineCount(element),
        clientHeight: element.clientHeight,
        scrollHeight: element.scrollHeight,
      }));
    const wrappedInteractiveLabels = interactiveLabels.filter((item) => (
      item.lines !== 1 || item.scrollHeight > item.clientHeight + tolerance
    ));

    const headings = [...document.querySelectorAll('h1, h2, h3, legend')]
      .filter(isVisible)
      .map((element) => {
        const style = getComputedStyle(element);
        return {
          ...rectData(element),
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth,
          minWidth: style.minWidth,
          overflowWrap: style.overflowWrap,
        };
      });
    const unsafeHeadings = headings.filter((heading) => (
      heading.left < -tolerance
      || heading.right > viewportWidth + tolerance
      || heading.scrollWidth > heading.clientWidth + tolerance
      || heading.overflowWrap !== 'anywhere'
      || Number.parseFloat(heading.minWidth) !== 0
    ));

    const containers = [...document.querySelectorAll(keyContainers.join(', '))]
      .filter(isVisible)
      .map(rectData);
    const containerFailures = containers.filter(outsideInlineBoundary);
    const evidence = containers.find((container) => container.selector.startsWith('article.evidence-sheet'));

    return {
      viewportWidth,
      overflow: {
        documentClient: documentElement.clientWidth,
        documentScroll: documentElement.scrollWidth,
        bodyClient: document.body.clientWidth,
        bodyScroll: document.body.scrollWidth,
      },
      clippedReadable,
      readableCount: readable.length,
      targetFailures,
      targetCount: targets.length,
      minTargetWidth: Math.min(...targets.map((target) => target.width)),
      minTargetHeight: Math.min(...targets.map((target) => target.height)),
      bureauMark,
      wrappedInteractiveLabels,
      interactiveLabelCount: interactiveLabels.length,
      maxInteractiveLines: Math.max(...interactiveLabels.map((item) => item.lines)),
      unsafeHeadings,
      headingCount: headings.length,
      containers,
      containerFailures,
      evidence,
      documentHeight: documentElement.scrollHeight,
    };
  }, KEY_CONTAINERS);
}

function assertLayout(layout, width, state) {
  const label = `${width}px ${state}`;
  expect.soft(
    layout.overflow.documentScroll,
    `${label}: document overflow ${JSON.stringify(layout.overflow)}`,
  ).toBeLessThanOrEqual(layout.overflow.documentClient);
  expect.soft(
    layout.overflow.bodyScroll,
    `${label}: body overflow ${JSON.stringify(layout.overflow)}`,
  ).toBeLessThanOrEqual(layout.overflow.bodyClient);
  expect.soft(layout.clippedReadable, `${label}: clipped readable content`).toEqual([]);
  expect.soft(layout.targetFailures, `${label}: touch targets below 44x44px`).toEqual([]);
  expect.soft(layout.bureauMark.width, `${label}: B.I.B. width`).toBeGreaterThanOrEqual(44);
  expect.soft(layout.bureauMark.height, `${label}: B.I.B. height`).toBeGreaterThanOrEqual(44);
  expect.soft(layout.wrappedInteractiveLabels, `${label}: wrapped interactive labels`).toEqual([]);
  expect.soft(layout.unsafeHeadings, `${label}: headings or legends outside safe wrapping contract`).toEqual([]);
  expect.soft(layout.containerFailures, `${label}: key containers outside document boundary`).toEqual([]);
}

async function assertStickyHeaderClearance(page, width, state) {
  const focusables = page.locator('#case-file :is(a[href], button:not(:disabled), input[type="radio"]:not(:disabled))');
  const measurements = [];

  for (let index = 0; index < await focusables.count(); index += 1) {
    const control = focusables.nth(index);
    if (!await control.isVisible()) continue;

    await control.evaluate((element) => {
      element.focus({ preventScroll: true });
      element.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
    });
    await expect(control).toBeFocused();
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())));

    const measurement = await control.evaluate((element) => {
      const header = document.querySelector('.bureau-header').getBoundingClientRect();
      const rect = element.getBoundingClientRect();
      return {
        control: `${element.tagName.toLowerCase()} "${element.getAttribute('aria-label') ?? element.textContent.trim() ?? element.value}"`,
        headerBottom: Number(header.bottom.toFixed(2)),
        controlTop: Number(rect.top.toFixed(2)),
        gap: Number((rect.top - header.bottom).toFixed(2)),
      };
    });
    measurements.push(measurement);
    expect.soft(
      measurement.controlTop,
      `${width}px ${state}: sticky header overlaps ${measurement.control}: ${JSON.stringify(measurement)}`,
    ).toBeGreaterThanOrEqual(measurement.headerBottom);
  }

  return measurements;
}

for (const width of WIDTHS) {
  test(`${width}px satisfies responsive invariants and visual baseline`, async ({ page }) => {
    test.setTimeout(90_000);
    const { fonts, network } = await loadInitialCase(page, width);

    const initial = await measureLayout(page);
    assertLayout(initial, width, 'initial');
    const initialFocus = await assertStickyHeaderClearance(page, width, 'initial');

    await completeCaseAndSettle(page);
    const completed = await measureLayout(page);
    assertLayout(completed, width, 'completed');
    const completedFocus = await assertStickyHeaderClearance(page, width, 'completed');

    const summary = {
      width,
      fonts: fonts.loaded,
      fontRequests: network.fontRequests.length,
      initial: {
        overflow: initial.overflow,
        minTargetWidth: initial.minTargetWidth,
        minTargetHeight: initial.minTargetHeight,
        bureauMark: {
          width: initial.bureauMark.width,
          height: initial.bureauMark.height,
          clientHeight: initial.bureauMark.clientHeight,
          scrollHeight: initial.bureauMark.scrollHeight,
          fontSize: initial.bureauMark.fontSize,
          lineHeight: initial.bureauMark.lineHeight,
        },
        maxInteractiveLines: initial.maxInteractiveLines,
        evidence: initial.evidence,
        minFocusGap: Math.min(...initialFocus.map((item) => item.gap)),
        documentHeight: initial.documentHeight,
      },
      completed: {
        overflow: completed.overflow,
        minTargetWidth: completed.minTargetWidth,
        minTargetHeight: completed.minTargetHeight,
        bureauMark: {
          width: completed.bureauMark.width,
          height: completed.bureauMark.height,
          clientHeight: completed.bureauMark.clientHeight,
          scrollHeight: completed.bureauMark.scrollHeight,
          fontSize: completed.bureauMark.fontSize,
          lineHeight: completed.bureauMark.lineHeight,
        },
        maxInteractiveLines: completed.maxInteractiveLines,
        evidence: completed.evidence,
        minFocusGap: Math.min(...completedFocus.map((item) => item.gap)),
        documentHeight: completed.documentHeight,
      },
    };
    console.log(`[responsive-measurement] ${JSON.stringify(summary)}`);

    await page.evaluate(() => {
      document.activeElement?.blur();
      scrollTo(0, 0);
    });
    await expect(page).toHaveScreenshot(`case-file-${width}.png`, {
      fullPage: true,
      animations: 'disabled',
      maxDiffPixelRatio: 0.01,
      /* The certificate prints today's date, which would otherwise
       * invalidate every baseline overnight. */
      mask: [page.locator('[data-certificate-date]')],
    });
  });
}
