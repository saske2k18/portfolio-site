const PORT = 3000;
const BASE_URL = `http://127.0.0.1:${PORT}`;
// CI uses the deliberately uncompressed local Express server. These are
// regression budgets; the production target remains LCP <= 2500 ms / score >= 0.90.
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
