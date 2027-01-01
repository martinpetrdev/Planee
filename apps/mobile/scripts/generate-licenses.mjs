// @ai/created(Claude Opus 5.5): Wrote the generator that collects license texts of every production dependency for the in-app licenses screen.

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUTPUT = new URL('../src/generated/licenses.json', import.meta.url);

// "@repo-apps/mobile..." also selects the workspace packages the app depends on, so their deps are included
const report = JSON.parse(
  execFileSync(
    'pnpm',
    [
      'licenses',
      'list',
      '--prod',
      '--json',
      '--filter',
      '@repo-apps/mobile...',
    ],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  ),
);

function readLicenseText(dir) {
  const files = readdirSync(dir)
    .filter((file) => /^(licen[cs]e|copying|notice)/i.test(file))
    // NOTICE files go after the license, Apache-2.0 requires them to be reproduced
    .sort((a, b) => /^notice/i.test(a) - /^notice/i.test(b));

  return files
    .map((file) => readFileSync(join(dir, file), 'utf8').trim())
    .join('\n\n');
}

const jsEntries = Object.values(report)
  .flat()
  .flatMap((pkg) =>
    pkg.versions.map((version, i) => ({
      name: pkg.name,
      version,
      license: pkg.license,
      text:
        readLicenseText(pkg.paths[i]) ||
        // ponytail: no license file shipped, falls back to a pointer to the SPDX text
        `Copyright (c) ${pkg.author ?? `${pkg.name} authors`}\n\nLicensed under ${pkg.license}, see https://spdx.org/licenses/${pkg.license}.html`,
    })),
  );

// Android Gradle dependencies, exported by the AboutLibraries plugin (plugins/with-oss-licenses.js) during the Gradle build
const nativeReportPath =
  process.argv[2] ??
  fileURLToPath(
    new URL(
      '../android/app/build/generated/aboutlibraries.json',
      import.meta.url,
    ),
  );

function readNativeEntries() {
  if (!existsSync(nativeReportPath)) {
    console.warn(`No native license report at ${nativeReportPath}, skipping`);
    return [];
  }

  const report = JSON.parse(readFileSync(nativeReportPath, 'utf8'));

  return report.libraries.map((lib) => {
    const licenses = lib.licenses.map((id) => report.licenses[id]);
    const holders = (lib.developers ?? []).map((dev) => dev.name).join(', ');

    return {
      name: lib.uniqueId,
      version: lib.artifactVersion ?? '',
      license:
        licenses.map((l) => l.spdxId ?? l.name).join(' OR ') || 'Unknown',
      // License texts are SPDX templates, so the copyright holders come first.
      // Proprietary SDK terms (Play services, ML Kit) have no text, only a URL.
      text: [
        holders && `Copyright (c) ${holders}`,
        ...licenses.map((l) => l.content?.trim() || `${l.name}: ${l.url}`),
      ]
        .filter(Boolean)
        .join('\n\n'),
    };
  });
}

const entries = [...jsEntries, ...readNativeEntries()].sort((a, b) =>
  a.name.localeCompare(b.name),
);

// Most packages share a few license texts, so each text is stored once and referenced by index
const texts = [...new Set(entries.map((entry) => entry.text))];
const packages = entries.map((entry) => ({
  ...entry,
  text: texts.indexOf(entry.text),
}));

writeFileSync(OUTPUT, JSON.stringify({ texts, packages }));
console.log(`Wrote ${entries.length} licenses`);
