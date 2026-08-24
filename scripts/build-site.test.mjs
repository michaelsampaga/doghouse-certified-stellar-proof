import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import { buildSite } from "./build-site.mjs";

const rootDir = path.resolve(import.meta.dirname, "..");

test("builds the static evidence page", async () => {
  const outDir = await mkdtemp(path.join(tmpdir(), "doghouse-stellar-site-"));

  try {
    await buildSite({ rootDir, outDir });

    const [html, deployment] = await Promise.all([
      readFile(path.join(outDir, "index.html"), "utf8"),
      readFile(path.join(outDir, "deployments", "testnet.json"), "utf8"),
    ]);

    assert.match(html, /Doghouse Certified/);
    assert.equal(JSON.parse(deployment).network, "Stellar Testnet");
  } finally {
    await rm(outDir, { recursive: true, force: true });
  }
});
