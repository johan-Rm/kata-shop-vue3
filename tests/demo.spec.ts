import {
  chromium,
  expect,
  test,
  type BrowserContext,
  type Page,
} from "@playwright/test";

async function simulateWrites(context: BrowserContext) {
  await context.route("https://dummyjson.com/carts/**", (route) =>
    route.fulfill({ json: {} }),
  );
}

function addButtons(page: Page) {
  return page.getByRole("button", { name: /^Ajouter au panier : / });
}

async function addConfirmed(page: Page, index = 0) {
  const button = addButtons(page).nth(index);
  const title = (await button.getAttribute("aria-label"))!.replace(
    /^Ajouter au panier : /,
    "",
  );
  await button.click();
  await expect(
    page.getByRole("status").filter({ hasText: title }),
  ).toBeVisible();
  return title;
}

test("01 — Product Gallery", async ({ page }) => {
  await page.goto("/");
  const first = page.locator('[aria-posinset="1"]');
  await expect(first.locator("img")).toBeVisible();
  await expect(first.getByRole("heading")).toHaveText(/\S/);
  await expect(first.locator("p")).toHaveText(/\d+,\d{2}\s*\$US/);
  await expect(first).toContainText(/Note :\s*\d+(?:\.\d+)? sur 5/);
  const title = await first.getByRole("heading").innerText();
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await expect(page.locator('[aria-setsize="56"]').first()).toBeAttached();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(first.getByRole("heading")).toHaveText(title);
});

test("02 — Responsive Design", async ({ page }) => {
  await page.goto("/");
  for (const [width, columns] of [
    [390, 1],
    [1280, 4],
    [1024, 4],
    [1023, 3],
    [639, 1],
    [640, 3],
  ] as const) {
    await page.setViewportSize({ width, height: 700 });
    await expect(page.locator('[data-index="0"] [aria-posinset]')).toHaveCount(
      columns,
    );

    await page.getByRole("button", { name: /^Panier/ }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeInViewport({ ratio: 1 });
    for (const element of [page.locator("html"), dialog]) {
      expect(
        await element.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  }
});

test("03 — Search and Filters", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("searchbox");
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await search.fill("mas");
  await page.clock.fastForward(200);
  await search.fill("mascara");
  await page.clock.fastForward(299);
  expect(new URL(page.url()).searchParams.has("q")).toBe(false);
  await page.clock.fastForward(1);
  await page.clock.resume();
  await expect(page).toHaveURL(/q=mascara/);
  await expect(page.locator("mark").first()).toHaveText(/mascara/i);
  const category = page.getByLabel("Catégorie");
  await category.selectOption("beauty");
  await expect(page).toHaveURL(/category=beauty/);
  await page.reload();
  await expect(search).toHaveValue("mascara");
  await expect(category).toHaveValue("beauty");
  await expect(page.locator("mark").first()).toHaveText(/mascara/i);
  await search.fill("zzzz-introuvable");
  await expect(page.getByText("Aucun produit disponible.")).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(0);
  await page.getByRole("button", { name: "Réinitialiser" }).press("Enter");
  await expect(search).toBeFocused();
  await expect(page).toHaveURL("/");
  await expect(addButtons(page).first()).toBeVisible();
});

test("04 — Shopping Cart", async ({ page, context }) => {
  await simulateWrites(context);
  await page.goto("/");
  await addConfirmed(page);
  await addConfirmed(page, 1);
  await page.getByRole("button", { name: "Panier (2)" }).click();
  const cart = page.getByRole("dialog");
  const total = cart.getByText(/Total\s*:/);
  const initialTotal = await total.innerText();
  await cart
    .getByRole("button", { name: /^Augmenter/ })
    .first()
    .click();
  await expect(total).not.toHaveText(initialTotal);
  await expect(page.getByRole("button", { name: "Panier (3)" })).toBeVisible();
  await cart
    .getByRole("button", { name: /^Diminuer/ })
    .first()
    .click();
  await expect(total).toHaveText(initialTotal);
  const remove = cart.getByRole("button", { name: /^Retirer/ });
  await remove.first().click();
  await expect(remove).toHaveCount(1);
  await remove.click();
  await expect(cart.getByText("Votre panier est vide.")).toBeFocused();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("forma-cart-v1")))
    .toBe("[]");
});

async function queueTwoAdds(page: Page, firstStatus: 201 | 500) {
  const requests: { id: number; quantity: number }[][] = [];
  let releaseFirst!: () => void;
  const firstResponse = new Promise<void>((resolve) => {
    releaseFirst = resolve;
  });
  await page.route("https://dummyjson.com/carts/add", async (route) => {
    requests.push(route.request().postDataJSON().products);
    if (requests.length === 1) {
      await firstResponse;
      await route.fulfill({ status: firstStatus, json: {} });
    } else {
      await route.fulfill({ status: 201, json: {} });
    }
  });
  await page.goto("/");
  const buttons = addButtons(page);
  try {
    await buttons.first().click();
    await expect.poll(() => requests.length).toBe(1);
    await buttons.nth(1).click();
    await expect(
      page.getByRole("button", { name: "Panier (2)" }),
    ).toBeVisible();
    expect(requests).toHaveLength(1);
    expect(
      await page.evaluate(() => localStorage.getItem("forma-cart-v1")),
    ).toBeNull();
  } finally {
    releaseFirst();
  }

  await expect.poll(() => requests.length).toBe(2);
  return requests;
}

test("05 — Optimistic Updates", async ({ page }) => {
  const requests = await queueTwoAdds(page, 201);
  expect(requests[1]).toHaveLength(2);
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem("forma-cart-v1") ?? "[]").length,
      ),
    )
    .toBe(2);
});

test("06 — Error Rollback", async ({ page, context }) => {
  await page.route(
    "https://dummyjson.com/carts/add",
    (route) => route.fulfill({ status: 500 }),
    { times: 1 },
  );
  await simulateWrites(context);
  await page.goto("/");
  await addButtons(page).first().click();
  await expect(page.getByRole("alert")).toContainText("a échoué");
  await expect(page.getByRole("button", { name: "Panier (0)" })).toBeVisible();
  await addConfirmed(page);
  await expect(page.getByRole("button", { name: "Panier (1)" })).toBeVisible();
  await page.evaluate(() => localStorage.clear());
  const requests = await queueTwoAdds(page, 500);
  await expect(page.getByRole("alert")).toContainText("a échoué");
  await expect(page.getByRole("button", { name: "Panier (1)" })).toBeVisible();
  expect(requests[1]).toHaveLength(1);
  expect(requests[1]?.[0]?.id).not.toBe(requests[0]?.[0]?.id);
});

test("07 — Cart Persistence", async ({ baseURL }) => {
  const profile = test.info().outputPath("profile");
  const launch = () => chromium.launchPersistentContext(profile, { baseURL });
  const first = await launch();
  let title: string;
  try {
    await simulateWrites(first);
    const page = await first.newPage();
    await page.goto("/");
    title = await addConfirmed(page);
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Panier (1)" }),
    ).toBeVisible();
  } finally {
    await first.close();
  }
  const reopened = await launch();
  try {
    const page = await reopened.newPage();
    await page.goto("/");
    await page.getByRole("button", { name: "Panier (1)" }).click();
    await expect(
      page.getByRole("dialog").getByText(title, { exact: true }),
    ).toBeVisible();
  } finally {
    await reopened.close();
  }
});

test("08 — Cross-tab Synchronization", async ({ page, context }) => {
  await simulateWrites(context);
  const other = await context.newPage();
  await Promise.all([page.goto("/"), other.goto("/")]);
  const title = await addConfirmed(page);
  await other.getByRole("button", { name: "Panier (1)" }).click();
  await other
    .getByRole("button", { name: "Augmenter la quantité de " + title })
    .click();
  await page.getByRole("button", { name: "Panier (2)" }).click();
  await page.getByRole("button", { name: /^Retirer/ }).click();
  await expect(other.getByText("Votre panier est vide.")).toBeVisible();
});

test("09 — Offline Mode", async ({ page, context }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "forma-cart-v1",
      JSON.stringify([
        { id: 1, title: "Produit sauvegardé", price: 5, quantity: 1 },
      ]),
    );
  });
  await page.goto("/");
  const firstProduct = page.getByRole("heading", { level: 2 }).first();
  const firstTitle = await firstProduct.innerText();
  await expect(page.getByRole("button", { name: "Panier (1)" })).toBeVisible();

  const connectivity = page.locator(
    '[data-section="offline-banner"][role="status"]',
  );
  await expect(connectivity).toBeEmpty();
  await page.getByRole("button", { name: "Panier (1)" }).click();
  await expect(page.getByRole("button", { name: /^Augmenter/ })).toBeEnabled();
  await page.keyboard.press("Escape");
  await context.setOffline(true);
  await expect(connectivity).toContainText(/actuellement hors ligne/);
  await expect(firstProduct).toHaveText(firstTitle);
  await expect(
    page.getByRole("button", { name: /^Ajouter au panier : / }).first(),
  ).toBeDisabled();

  await page.getByRole("button", { name: "Panier (1)" }).click();
  const cart = page.getByRole("dialog");
  await expect(
    cart.getByText("Produit sauvegardé", { exact: true }),
  ).toBeVisible();
  await expect(cart.getByRole("button", { name: /^Augmenter/ })).toBeDisabled();

  await context.setOffline(false);
  await expect(cart.getByRole("button", { name: /^Augmenter/ })).toBeEnabled();
  await expect(page.getByText(/actuellement hors ligne/)).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(connectivity).toHaveText("Connexion rétablie.");
});

test("10 — Accessibility", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Aller au contenu principal" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.locator('[aria-posinset="1"] button').focus();
  for (let index = 2; index <= 28; index++) {
    await page.keyboard.press("Tab");
    await expect(
      page.locator(`[aria-posinset="${index}"] button`),
    ).toBeFocused();
  }
  for (let index = 27; index >= 1; index--) {
    await page.keyboard.press("Shift+Tab");
    await expect(
      page.locator(`[aria-posinset="${index}"] button`),
    ).toBeFocused();
  }
  const cartButton = page.getByRole("button", { name: /^Panier/ });
  await cartButton.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Votre panier" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Fermer" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(cartButton).toBeFocused();
});

test("11 — SSR & Hydration", async ({ page }) => {
  const requests: string[] = [];
  const hydrationErrors: string[] = [];
  page.on("console", (message) => {
    if (/hydration.*mismatch/i.test(message.text()))
      hydrationErrors.push(message.text());
  });
  page.on("request", (request) => {
    if (request.url().startsWith("https://dummyjson.com/products?")) {
      requests.push(request.url());
    }
  });

  const response = await page.goto("/");
  const catalogue = page.getByRole("region", { name: /^Tous les produits/ });
  await expect(catalogue.locator("h1#product-list-title")).toHaveCount(1);
  expect(
    (await response?.text())?.match(/aria-label="Ajouter au panier : [^"]+"/g),
  ).toHaveLength(28);
  await expect(
    page
      .locator("main#main-content > section[data-section='catalogue']")
      .getByRole("heading", { level: 2 })
      .first(),
  ).toBeVisible();
  await expect.poll(() => page.getByRole("listitem").count()).toBeLessThan(28);
  await page.getByRole("button", { name: /^Panier/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(requests).toEqual([]);
  expect(hydrationErrors).toEqual([]);
});

test("12 — Virtual Scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const first = page.locator('[aria-posinset="1"] button');
  await first.focus();
  for (const size of [56, 84]) {
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );
    await expect(
      page.locator('[aria-setsize="' + size + '"]').first(),
    ).toBeAttached();
  }
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await expect(page.locator('[aria-posinset="84"]')).toBeInViewport();
  await expect(first).toBeFocused();
  await expect(page.locator('[aria-posinset="40"]')).toHaveCount(0);
  await expect
    .poll(() => page.locator("[aria-posinset]").count())
    .toBeLessThan(28);
});
