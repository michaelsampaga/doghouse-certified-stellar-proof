import assert from "node:assert/strict";
import test from "node:test";

import { renderDeploymentEvidence, validateSiteSource } from "./check-site.mjs";

const safeHtml = `
  <h1>Doghouse Certified</h1>
  <p>Public proof. Private evidence.</p>
  <p>Doghouse Certified is the platform: an evidence-led certification system for venues.</p>
  <p>Stellar is the trust rail: a minimal public record.</p>
  <p>Stellar InstaAward · Technical baseline</p>
  <p>Synthetic Testnet proof — not a certification</p>
  <p>The Doghouse Certified platform, assessment evidence, and certification logic remain private.</p>
`;

test("accepts the required public/private boundary language", () => {
  assert.deepEqual(validateSiteSource(safeHtml), []);
});

test("rejects private-platform implementation references", () => {
  const findings = validateSiteSource(`${safeHtml} Firebase customer scoring schema`);
  assert.ok(findings.some((finding) => finding.includes("private-system term")));
});

test("shows a plain-language non-link deployment status while approval is pending", () => {
  const html = renderDeploymentEvidence({
    network: "Stellar Testnet",
    status: "local-baseline-awaiting-deployment-approval",
    contract_id: null,
    deployment_transaction: null,
    issue_transaction: null,
    wasm_sha256: null,
    deployed_at: null,
  });

  assert.match(html, /Local baseline verified\. Testnet deployment intentionally pending\./);
  assert.match(html, /proposed 30-day scope/);
  assert.doesNotMatch(html, /href=/);
  assert.doesNotMatch(html, />null</);
});

test("renders populated evidence as Testnet-only links", () => {
  const html = renderDeploymentEvidence({
    network: "Stellar Testnet",
    status: "deployed",
    contract_id: "CA_TEST_CONTRACT",
    deployment_transaction: "deploy-hash",
    issue_transaction: "issue-hash",
    wasm_sha256: "abc123",
    deployed_at: "2026-08-24T00:00:00Z",
  });

  assert.match(html, /Testnet-only/);
  assert.match(html, /CA_TEST_CONTRACT/);
  assert.match(html, /stellar.expert\/explorer\/testnet\/contract/);
  assert.match(html, /stellar.expert\/explorer\/testnet\/tx/);
});
