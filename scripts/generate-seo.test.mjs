import test from "node:test";
import assert from "node:assert/strict";

import { shouldAbortSeoGeneration } from "./generate-seo.mjs";

test("a backend outage does not abort SEO generation", () => {
  assert.equal(shouldAbortSeoGeneration(new Error("events request failed with HTTP 503")), false);
});

test("duplicate slugs abort SEO generation", () => {
  assert.equal(
    shouldAbortSeoGeneration(new Error("Duplicate published slug resolves to /blog/a")),
    true,
  );
});
