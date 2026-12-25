// Scheduled check: compares the latest Cyberpunk RED Core release, and the Foundry versions it supports,
// with what module.json declares. Prints a Markdown report and sets the `drift` output for the workflow.
import { appendFileSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const CPR_API =
  "https://gitlab.com/api/v4/projects/cyberpunk-red-team%2Ffvtt-cyberpunk-red-core";
const CPR_ID = "cyberpunk-red-core";

/** "v0.93.2" → "0.93.2". */
const bare = (version) => String(version ?? "").replace(/^v/, "");

/**
 * What differs between the latest CPR release and module.json. Pure, so Node can unit-test it.
 *
 * @param {object} manifest - this module's module.json
 * @param {string} cprTag - the latest CPR release tag, such as "v0.93.2"
 * @param {{minimum?: unknown, verified?: unknown, maximum?: unknown}} cprFoundry - that release's Foundry compatibility
 * @returns {string[]} one line per difference; empty when nothing changed
 */
export function compareUpstream(manifest, cprTag, cprFoundry) {
  const drift = [];
  const system = manifest.relationships?.systems?.find((s) => s.id === CPR_ID);
  const verified = bare(system?.compatibility?.verified);
  const latest = bare(cprTag);
  if (latest !== verified) {
    drift.push(
      `Cyberpunk RED Core ${latest} is the latest release; module.json is verified with ${verified || "nothing"}.`,
    );
  }
  const ours = String(manifest.compatibility?.maximum ?? "");
  const theirs = String(cprFoundry?.maximum ?? "");
  if (theirs !== "" && theirs.split(".")[0] !== ours.split(".")[0]) {
    drift.push(
      `Cyberpunk RED Core ${latest} supports Foundry up to ${theirs}; module.json's maximum is ${ours || "unset"}.`,
    );
  }
  return drift;
}

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response.json();
}

async function main() {
  const manifest = JSON.parse(readFileSync("module.json", "utf8"));
  const [release] = await getJson(`${CPR_API}/releases?per_page=1`);
  const system = await getJson(
    `${CPR_API}/repository/files/src%2Fsystem.json/raw?ref=${encodeURIComponent(release.tag_name)}`,
  );
  const drift = compareUpstream(
    manifest,
    release.tag_name,
    system.compatibility,
  );
  const report = drift.length
    ? [
        `Cyberpunk RED Core [${release.tag_name}](https://gitlab.com/cyberpunk-red-team/fvtt-cyberpunk-red-core/-/releases/${release.tag_name}) was released ${release.released_at.slice(0, 10)}.`,
        "",
        ...drift.map((line) => `- ${line}`),
        "",
        "Check the hooks listed in the latest port spec against the new release, run `docs/manual-test.md`, and update `module.json` and the README.",
      ].join("\n")
    : `Up to date with Cyberpunk RED Core ${release.tag_name}.`;
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
  }
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `drift=${drift.length > 0}\ntag=${release.tag_name}\n`,
    );
  }
  if (drift.length) {
    appendFileSync("upstream-report.md", `${report}\n`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
