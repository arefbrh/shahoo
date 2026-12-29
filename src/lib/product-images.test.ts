import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { test } from "node:test";

import { isShopImage } from "./media-bytes.ts";
import { bundledProductImage, productImageUrl } from "./product-images.ts";

test("every bundled product photo exists, is renderable and is listed", () => {
  const files = readdirSync("public/assets/products");
  assert.equal(files.length, 18);
  for (const file of files) {
    const url = bundledProductImage(file.replace(/\.webp$/, ""));
    assert.equal(url, `/assets/products/${file}`);
    assert.ok(isShopImage(url));
    assert.ok(existsSync(`public${url}`));
  }
});

test("an attached image wins and unknown products keep the drawn mark", () => {
  assert.equal(
    productImageUrl("oil-castor", "/media/file/med-12345678"),
    "/media/file/med-12345678",
  );
  assert.equal(productImageUrl("oil-castor", ""), "/assets/products/oil-castor.webp");
  assert.equal(productImageUrl("oil-ostrich", null), "");
  assert.ok(!isShopImage("/assets/products/../x.webp"));
});
