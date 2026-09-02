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
  <nav>
    <a href="#solution">Solution</a>
    <a href="#workflow">How it works</a>
    <a href="#stellar">Why Stellar</a>
    <a href="#evidence">Current proof</a>
  </nav>
  <section id="solution">
    <h1>Turn “dog-friendly” from a claim into a credential people can trust.</h1>
    <p>Doghouse Certified is a standards-led certification platform for dog-welcoming venues.</p>
    <p>Versioned controls across six pillars guide a private evidence assessment, independent review, and authorized human decision.</p>
    <p>The platform is in private beta and currently demonstrates its workflow with synthetic records.</p>
    <p>Private beta · Synthetic demonstration records · First external café pilot in preparation</p>
  </section>
  <section id="workflow"><h2>How Doghouse Certified works</h2></section>
  <section id="stellar"><h2>Stellar is the proposed public trust rail.</h2><p>30-day target on Stellar Testnet</p></section>
  <section id="evidence"><h2>Existing Testnet proof</h2><p>The core Soroban issue/read path is already demonstrated.</p></section>
  <p>Public proof. Private evidence.</p>
  <p>The Doghouse Certified platform, assessment evidence, and certification logic remain private.</p>
  <a href="https://docs.google.com/document/d/1hCirkxDRU1Yw3OCpABh-6hY3yRVrTMP2VgZXMNNl_EA/edit?usp=sharing">Read the Statement of Work</a>
  <a href="https://github.com/michaelsampaga/doghouse-certified-stellar-proof">Inspect the public repository</a>
`;

const pendingEvidence = {
  network: "Stellar Testnet",
  status: "pending-evidence",
  contract_id: null,
  deployment_transaction: null,
  issue_transaction: null,
  wasm_sha256: "835e06c6d6d403a75af1eaca6332261f92c778394b235c2da404120b7ed95cae",
  deployed_at: null,
};

const completeDeployment = {
  network: "Stellar Testnet",
  status: "deployed",
  contract_id: `C${"A".repeat(55)}`,
  deployment_transaction: "a".repeat(64),
  issue_transaction: "b".repeat(64),
  wasm_sha256: pendingEvidence.wasm_sha256,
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

test("accepts a product-first reviewer journey with public/private boundary language", () => {
  assert.deepEqual(validateSiteSource(safeHtml), []);
});

test("rejects a reviewer journey that presents technical evidence before the product workflow", () => {
  const findings = validateSiteSource(
    safeHtml
      .replace('<section id="workflow"><h2>How Doghouse Certified works</h2></section>', "")
      .replace(
        '<section id="evidence"><h2>Existing Testnet proof</h2></section>',
        '<section id="evidence"><h2>Existing Testnet proof</h2></section><section id="workflow"><h2>How Doghouse Certified works</h2></section>',
      ),
  );

  assert.ok(findings.some((finding) => finding.includes("section order")));
});

test("rejects the obsolete 30-control product claim", () => {
  const findings = validateSiteSource(`${safeHtml}<p>30 controls</p>`);
  assert.ok(findings.some((finding) => finding.includes("unsupported product claim")));
});

test("rejects private-platform implementation references", () => {
  const findings = validateSiteSource(`${safeHtml} Firebase customer scoring schema`);
  assert.ok(findings.some((finding) => finding.includes("private-system term")));
});

test("shows a plain-language non-link status while deployment evidence is pending", () => {
  const html = renderDeploymentEvidence(pendingEvidence);

  assert.match(html, /Local baseline verified\. Testnet deployment pending\./);
  assert.match(html, /No Testnet transaction is represented/);
  assert.doesNotMatch(html, /href=/);
  assert.doesNotMatch(html, />null</);
});

test("rejects on-chain identifiers in a pending evidence record", async () => {
  await withSiteFixture(
    { ...pendingEvidence, contract_id: "CA_INCOMPLETE_CONTRACT" },
    async (rootDir) => {
      await assert.rejects(
        checkSite({ rootDir }),
        /pending evidence record requires contract_id to remain null/,
      );
    },
  );
});

test("rejects deployed status without complete identifiers", async () => {
  await withSiteFixture({ ...pendingEvidence, status: "deployed" }, async (rootDir) => {
    await assert.rejects(
      checkSite({ rootDir }),
      /deployed evidence requires a valid contract_id/,
    );
  });
});

test("accepts a complete Testnet deployment evidence record", async () => {
  await withSiteFixture(completeDeployment, async (rootDir) => {
    await assert.doesNotReject(checkSite({ rootDir }));
  });
});

test("fails closed when deployed evidence is incomplete", () => {
  const html = renderDeploymentEvidence({
    ...pendingEvidence,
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

test("uses the requested reviewer headings without claiming funded verifier work", () => {
  const readme = readFileSync(join(repositoryRoot, "README.md"), "utf8");

  for (const heading of [
    "Problem",
    "Solution",
    "Features",
    "How Stellar Is Used",
    "Product Screenshots",
    "Team",
  ]) {
    assert.match(readme, new RegExp(`^## ${heading}$`, "m"));
  }
  assert.match(readme, /not the funded walletless verifier/i);
  assert.match(readme, /not part of the proposed funded 160 hours/i);
});

test("describes atomic issuer binding instead of a public initializer", () => {
  const html = readFileSync(join(repositoryRoot, "site", "index.html"), "utf8");

  assert.match(html, /<code>atomic deployment<\/code>/);
  assert.doesNotMatch(html, /<code>initialize<\/code>/);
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

test("keeps every local site image present and encoded as declared", () => {
  const html = readFileSync(join(repositoryRoot, "site", "index.html"), "utf8");
  const imageSources = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((match) => match[1]);

  assert.ok(imageSources.length >= 3, "site should include the approved Doghouse visual assets");

  for (const source of imageSources) {
    assert.ok(!source.startsWith("http"), `${source} should be committed locally`);
    const bytes = readFileSync(join(repositoryRoot, "site", source));
    assert.ok(bytes.length > 20_000, `${source} should contain a production-quality image`);

    if (source.endsWith(".png")) {
      assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    } else if (source.endsWith(".webp")) {
      assert.equal(bytes.subarray(0, 4).toString("ascii"), "RIFF");
      assert.equal(bytes.subarray(8, 12).toString("ascii"), "WEBP");
    } else {
      assert.fail(`${source} uses an unsupported image extension`);
    }
  }
});

test("does not publish the private readiness-review capture", () => {
  const html = readFileSync(join(repositoryRoot, "site", "index.html"), "utf8");

  assert.doesNotMatch(html, /readiness-review-synthetic/i);
  assert.doesNotMatch(html, /firebase auth|weighted score|reviewer rationale/i);
});

test("attributes the public submission content to Michael Sampaga", () => {
  const html = readFileSync(join(repositoryRoot, "site", "index.html"), "utf8");

  for (const name of ["author", "creator", "copyright"]) {
    assert.match(html, new RegExp(`<meta name="${name}" content="Michael Sampaga"`));
  }
});

test("keeps long deployment evidence inside narrow mobile columns", () => {
  const css = readFileSync(join(repositoryRoot, "site", "styles.css"), "utf8");

  assert.match(css, /\.evidence > \*[^}]*min-width:\s*0/s);
  assert.match(css, /\.evidence \.section-heading h2[^}]*overflow-wrap:\s*anywhere/s);
  assert.match(css, /\.evidence-row a[^}]*display:\s*inline[^}]*overflow-wrap:\s*anywhere/s);
});
