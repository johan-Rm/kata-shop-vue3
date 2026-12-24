import { parse } from "devalue";
import { expect, test, vi } from "vitest";
import { render } from "./entry-server";

test.each(["/", "/?q=soap"])(
  "renders a retry action at %s when the product API is unreachable",
  async (url) => {
    const request = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("offline"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const { content } = await render(url);
      expect(content).toContain("Impossible de charger les produits.");
      expect(content).toContain("Réessayer");
      expect(request).toHaveBeenCalledTimes(1);
    } finally {
      request.mockRestore();
      log.mockRestore();
    }
  },
);

test("isolates concurrent SSR renders and serializes only their own product page", async () => {
  const pages = ["Lampe", "Chaise"].map((title, index) => ({
    products: [
      { id: index + 1, title, price: 10, rating: 4, thumbnail: "image.png" },
    ],
    total: 1,
  }));
  const request = vi.spyOn(globalThis, "fetch");
  for (const page of pages) request.mockResolvedValueOnce(Response.json(page));
  try {
    const renders = await Promise.all([render("/"), render("/")]);
    expect(request).toHaveBeenCalledTimes(2);
    for (const page of pages) {
      const result = renders.find(({ content }) =>
        content.includes(page.products[0]!.title),
      );
      expect(result).toBeDefined();
      expect(parse(result!.state)).toMatchObject({
        queries: [{ state: { status: "success", data: { pages: [page] } } }],
      });
    }
  } finally {
    request.mockRestore();
  }
});
