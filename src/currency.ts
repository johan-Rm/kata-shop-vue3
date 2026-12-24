/** @file Share a French-language USD formatter between the gallery and the cart. */
export const currency = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "USD",
});
