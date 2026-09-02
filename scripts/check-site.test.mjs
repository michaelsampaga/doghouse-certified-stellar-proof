import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { checkSite, renderDeploymentEvidence, validateSiteSource } from "./check-site.mjs";

const repositoryRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const safeHtml = `
  <h1>Doghouse Certified</h1>
  <p>Public proof. Private evidence.</p>
  <p>Doghouse Certified is the platform: an evidence-led certification system for venues.</p>
  <p>Stellar is the trust rail: a minimal public record.</p>
  <p>Stellar InstaAward · Technical baseline</p>
  <p>Synthetic Testnet proof — not a certification</p>
  <p>The Doghouse Certified platform, assessment evidence, and certification logic remain private.</p>
`;

const preAwardDeployment = {
  network: "Stellar Testnet",
  status: "local-baseline-awaiting-deployment-approval",
  contract_id: null,
  deployment_transaction: null,
  issue_transaction: null,
  wasm_sha256: "bc83afb05f6c8596fef24374568d2282cc55747c1c0e536cf07cc675140bff4c",
  deployed_at: null,
};

const completeDeployment = {
  network: "Stellar Testnet",
  status: "deployed",
  contract_id: `C${"A".repeat(55)}`,
  deployment_transaction: "a".repeat(64),
  issue_transaction: "b".repeat(64),
  wasm_sha256: preAwardDeployment.wasm_sha256,
  deployed_at: "2026-09-02T00:00:00Z",
};

async function withSiteFixture(deployment, callback) {
  const rootDir = await mkdtemp(join(tmpdir(), "doghouse-site-check-"));

  try {
    await mkdir(join(rootDir, "site"));
    await mkdir(join(rootDir, "deployments"));
    await writeFile(join(rootDir, "site", "index.html"), safeHtml);
    await writeFile(
      join(rootDir, "deployments", "testnet.json"),
      JSON.stringify(deployment),
    );
    await callback(rootDir);
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
}

test("accepts the required public/private boundary language", () => {
  assert.deepEqual(validateSiteSource(safeHtml), []);
});

test("rejects private-platform implementation references", () => {
  const findings = validateSiteSource(`${safeHtml} Firebase customer scoring schema`);
  assert.ok(findings.some((finding) => finding.includes("private-system term")));
});

test("shows a plain-language non-link deployment status while approval is pending", () => {
  const html = renderDeploymentEvidence(preAwardDeployment);

  assert.match(html, /Local baseline verified\. Testnet deployment intentionally pending\./);
  assert.match(html, /proposed 30-day scope/);
  assert.doesNotMatch(html, /href=/);
  assert.doesNotMatch(html, />null</);
});

test("blocks on-chain identifiers while the pre-award deployment lock is active", async () => {
  await withSiteFixture(
    { ...preAwardDeployment, contract_id: "CA_UNAPPROVED_CONTRACT" },
    async (rootDir) => {
      await assert.rejects(
        checkSite({ rootDir }),
        /pre-award deployment lock requires contract_id to remain null/,
      );
    },
  );
});

test("blocks a deployment-status change before award approval", async () => {
  await withSiteFixture({ ...preAwardDeployment, status: "deployed" }, async (rootDir) => {
    await assert.rejects(
      checkSite({ rootDir }),
      /pre-award deployment lock requires status local-baseline-awaiting-deployment-approval/,
    );
  });
});

test("fails closed when deployed evidence is incomplete", () => {
  const html = renderDeploymentEvidence({
    ...preAwardDeployment,
    status: "deployed",
    contract_id: "CA_PARTIAL_CONTRACT",
  });

  assert.match(html, /Evidence incomplete/);
  assert.doesNotMatch(html, /href=/);
  assert.doesNotMatch(html, /CA_PARTIAL_CONTRACT/);
});

test("fails closed on whitespace deployment placeholders", () => {
  const html = renderDeploymentEvidence({
    ...completeDeployment,
    contract_id: " ",
    deployment_transaction: " ",
    issue_transaction: " ",
    deployed_at: " ",
  });

  assert.match(html, /Evidence incomplete/);
  assert.doesNotMatch(html, /href=/);
});

test("fails closed on malformed deployment identifiers", () => {
  const invalidFields = {
    contract_id: "not-a-contract",
    deployment_transaction: "not-a-transaction",
    issue_transaction: "also-not-a-transaction",
    wasm_sha256: "not-a-checksum",
    deployed_at: "not-a-timestamp",
  };

  for (const [field, value] of Object.entries(invalidFields)) {
    const html = renderDeploymentEvidence({ ...completeDeployment, [field]: value });
    assert.match(html, /Evidence incomplete/, `${field} should fail closed`);
    assert.doesNotMatch(html, /href=/, `${field} should not produce explorer links`);
  }
});

test("renders populated evidence as Testnet-only links", () => {
  const html = renderDeploymentEvidence(completeDeployment);

  assert.match(html, /Testnet-only/);
  assert.ok(html.includes(completeDeployment.contract_id));
  assert.match(html, /stellar.expert\/explorer\/testnet\/contract/);
  assert.match(html, /stellar.expert\/explorer\/testnet\/tx/);
});

test("documents the local-only visual baseline without implying Testnet deployment", () => {
  const readme = readFileSync(join(repositoryRoot, "README.md"), "utf8");

  assert.match(readme, /## Visual baseline/);
  assert.match(readme, /local pre-award artifacts/i);
  assert.match(readme, /do not demonstrate Testnet deployment/i);
});

test("keeps all reviewer-facing baseline screenshots in the repository", () => {
  const screenshots = [
    "docs/screenshots/pre-award-overview-desktop.png",
    "docs/screenshots/pre-award-overview-mobile.png",
    "docs/screenshots/pre-award-evidence-desktop.png",
  ];

  for (const screenshot of screenshots) {
    const screenshotPath = join(repositoryRoot, screenshot);
    assert.ok(statSync(screenshotPath).size > 25_000, `${screenshot} should be a high-quality PNG`);
    assert.equal(
      readFileSync(screenshotPath).subarray(0, 8).toString("hex"),
      "89504e470d0a1a0a",
      `${screenshot} should contain PNG bytes`,
    );
  }
});
