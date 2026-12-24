# KataShop — Test Results

## 1. Executive Summary

The release checks cover the product gallery and shopping cart in both development and production. The mobile performance target is a First Contentful Paint (FCP) below **1,000 ms** in Lighthouse.

| Check                                                 | Result                                     |
| ----------------------------------------------------- | ------------------------------------------ |
| Code quality (ESLint, Prettier, TypeScript)           | ✅ Passed                                  |
| Security audit (production dependencies)              | ✅ 0 known vulnerabilities in 114 packages |
| Unit tests (Vitest)                                   | ✅ 39/39 passed                            |
| End-to-end tests (Playwright, development)            | ✅ 12/12 passed in 23.9 s                  |
| End-to-end tests (Playwright, production)             | ✅ 12/12 passed in 22.4 s                  |
| Lighthouse (mobile simulation)                        | ✅ 99/100 performance · FCP 609.39 ms      |
| Production build and bundle analysis (client and SSR) | ✅ Client and SSR builds passed            |

## 2. Code Quality

All three checks passed as part of `make code-quality`. Run them individually with `make lint`, `make format` or `make types`.

| Check         | Command              | Result                               |
| ------------- | -------------------- | ------------------------------------ |
| Linting       | `eslint .`           | $`\textcolor{green}{\text{Passed}}`$ |
| Formatting    | `prettier --check .` | $`\textcolor{green}{\text{Passed}}`$ |
| Type checking | `vue-tsc --noEmit`   | $`\textcolor{green}{\text{Passed}}`$ |

## 3. Security Audit

Bun 1.4.0 checked **114 production packages** in **357 ms** and reported **no known vulnerabilities**. The audit (`bun audit --production`) excludes development dependencies.

## 4. Unit Tests

Vitest 4.1.12 ran **39 tests across 5 files in 1.46 s**. All passed.

| Test suite                                                        | Passed |
| ----------------------------------------------------------------- | -----: |
| [Cart storage](./src/services/cart.storage.test.ts)               |    8/8 |
| [Cart operations and totals](./src/services/cart.test.ts)         |    9/9 |
| [Product API](./src/services/product.api.test.ts)                 |  13/13 |
| [Optimistic cart updates and rollback](./src/stores/cart.test.ts) |    6/6 |
| [Server-side rendering](./src/entry-server.test.ts)               |    3/3 |

## 5. End-to-End Tests

All [12 scenarios](./tests/demo.spec.ts) passed in both environments: **23.9 s in development** and **22.4 s in production**. Each run used one Playwright worker.

| Scenario                       | Development | Production |
| ------------------------------ | ----------- | ---------- |
| 01 — Product Gallery           | ✅ 1.2 s    | ✅ 1.0 s   |
| 02 — Responsive Design         | ✅ 5.0 s    | ✅ 5.1 s   |
| 03 — Search and Filters        | ✅ 2.3 s    | ✅ 2.0 s   |
| 04 — Shopping Cart             | ✅ 1.6 s    | ✅ 1.7 s   |
| 05 — Optimistic Updates        | ✅ 918 ms   | ✅ 891 ms  |
| 06 — Error Rollback            | ✅ 1.4 s    | ✅ 1.4 s   |
| 07 — Cart Persistence          | ✅ 2.2 s    | ✅ 2.4 s   |
| 08 — Cross-tab Synchronization | ✅ 2.0 s    | ✅ 1.8 s   |
| 09 — Offline Mode              | ✅ 895 ms   | ✅ 973 ms  |
| 10 — Accessibility             | ✅ 2.0 s    | ✅ 2.1 s   |
| 11 — SSR & Hydration           | ✅ 669 ms   | ✅ 807 ms  |
| 12 — Virtual Scrolling         | ✅ 1.1 s    | ✅ 1.2 s   |

## 6. Lighthouse Performance

✅ **First Contentful Paint: 609.39 ms**, below the 1,000 ms target.

Lighthouse tested a fresh production build using mobile simulation. These results describe one lab run, not real-user performance.

| Category         |   Score |
| ---------------- | ------: |
| Performance      |  99/100 |
| Accessibility    | 100/100 |
| Best Practices   | 100/100 |
| SEO              | 100/100 |
| Agentic Browsing | 100/100 |

| Metric                                     | Measurement |
| ------------------------------------------ | ----------: |
| First Contentful Paint (FCP)               |   609.39 ms |
| Largest Contentful Paint (LCP)             |       1.8 s |
| Observed server wait for the root document |      400 ms |
| Total Blocking Time (TBT)                  |       80 ms |
| Cumulative Layout Shift (CLS)              |           0 |

## 7. Build & Bundle Analysis

Vite 7.3.8 built both production targets with `make build`.

| Target | Modules transformed | Build time |
| ------ | ------------------: | ---------: |
| Client |                 151 |     2.33 s |
| SSR    |                  58 |     705 ms |

### Client assets

| Asset            |      Size |     Gzip |
| ---------------- | --------: | -------: |
| index.html       |   0.94 kB |  0.52 kB |
| index.css        |  23.68 kB |  5.69 kB |
| index.js         | 148.54 kB | 48.93 kB |
| currency.js      |  90.29 kB | 35.92 kB |
| ShoppingCart.js  |   2.64 kB |  1.31 kB |
| ShoppingCart.css |   0.19 kB |  0.15 kB |

Vite emitted the shopping cart as separate JavaScript and CSS files (**1.46 kB combined with gzip**). Sizes describe build artifacts, not measured network transfers. Content hashes are omitted for readability.

### Server assets

The SSR build produced `entry-server.js` (58.15 kB) and a separate `ShoppingCart.js` chunk (4.11 kB). These files run on the server and are not sent to the browser.

## 8. Test Environment

| Component          | Version or configuration                  |
| ------------------ | ----------------------------------------- |
| Platform           | Linux                                     |
| Node.js            | 24.20.0                                   |
| Bun                | 1.4.0                                     |
| Vite               | 7.3.8                                     |
| Vitest             | 4.1.12                                    |
| Playwright         | 1 worker per run                          |
| Lighthouse browser | Chromium 161.0.8219.4 (mobile simulation) |

## 9. Reproduce the Results

With dependencies and the Playwright browser installed, run these commands from the project root:

```bash
make code-quality
make security-audit
make build
make test-playwright
PRODUCTION=1 make test-playwright
make lighthouse-mobile
```

The production Playwright run uses the existing build. Lighthouse rebuilds the application before measuring it. Server-side product requests depend on DummyJSON, so network conditions can affect results.
