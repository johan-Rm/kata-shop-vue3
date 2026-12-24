commands := dev build start lint format types test

.PHONY: install $(commands) code-quality security-audit test-playwright lighthouse-mobile

install:
	bun install --frozen-lockfile

$(commands):
	bun run $@

code-quality:
	bun run check

security-audit:
	bun audit --production

test-playwright:
	bun run test-e2e

lighthouse-mobile:
	bun run lighthouse