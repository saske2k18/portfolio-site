// Use the same port as server.js so an open review of a different checkout is never measured.
const PORT = Number(process.env.PORT || 3000);
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) throw new Error('Invalid PORT');
const BASE_URL = `http://127.0.0.1:${PORT}`;
// Keep mobile performance budgets identical for local and CI checks.
const LCP_BUDGET_MS = 2500;
const TBT_BUDGET_MS = 200;
const CLS_BUDGET = 0.1;

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'node server.js',
      startServerReadyPattern: 'Portfolio is available',
      startServerReadyTimeout: 30000,
      url: [
        `${BASE_URL}/`,
        `${BASE_URL}/projects/smart-home-interactive-system/`,
        `${BASE_URL}/projects/vniizht-services-catalog/`,
        `${BASE_URL}/projects/project-cobra-3d-pipeline/`,
        `${BASE_URL}/projects/social-motion-collection/`,
        `${BASE_URL}/projects/gothic-architecture-interactive-app/`,
        `${BASE_URL}/projects/moscow-3-architectural-visualization/`
      ],
      numberOfRuns: 3,
      settings: {
        chromeFlags: '--headless --no-sandbox --disable-gpu',
        onlyCategories: ['performance', 'seo', 'accessibility', 'best-practices']
      }
    },
    assert: {
      aggregationMethod: 'median-run',
      assertions: {
        'largest-contentful-paint': ['error', { maxNumericValue: LCP_BUDGET_MS }],
        'total-blocking-time': ['error', { maxNumericValue: TBT_BUDGET_MS }],
        'cumulative-layout-shift': ['error', { maxNumericValue: CLS_BUDGET }],
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 1 }],
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:best-practices': ['error', { minScore: 1 }]
      }
    },
    upload: { target: 'filesystem', outputDir: './artifacts/lighthouse' }
  }
};
