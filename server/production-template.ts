/** @file Prepare the production SSR shell with optional inline CSS. */
import { readFile } from "node:fs/promises";

/**
 * Loads the production template once and inlines its stylesheet when enabled.
 * Escapes closing style tags in the CSS so they cannot end the HTML style block early.
 * Set `INLINE_CSS=0` to keep the separate stylesheet request.
 */
export const loadProductionTemplate = async () => {
  const html = await readFile("dist/client/index.html", "utf8");
  if (process.env.INLINE_CSS === "0") return html;

  const stylesheet = html.match(
    /<link rel="stylesheet"[^>]* href="(\/assets\/[^"]+\.css)"[^>]*>/,
  );
  if (!stylesheet) return html;

  const css = await readFile(`dist/client${stylesheet[1]}`, "utf8");
  const inlineCss = css.replace(
    /<\/style/gi,
    (match) => `\\3c ${match.slice(1)}`,
  );
  return html.replace(stylesheet[0], () => `<style>${inlineCss}</style>`);
};
