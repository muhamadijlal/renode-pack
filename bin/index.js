#!/usr/bin/env node
/**
 * CLI that creates a new project from the templates.
 *
 *   npx renode-pack my-app              -> asks what to create
 *   npx renode-pack my-app --backend    -> backend only
 *   npx renode-pack my-app --frontend   -> frontend only
 *   npx renode-pack my-app --both       -> backend + frontend
 *   add --install to run npm install right away
 *   npx renode-pack --version           -> show the version
 */
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { stdin, stdout } from 'node:process';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATES_DIR = path.join(PACKAGE_ROOT, 'templates');
const { version: CLI_VERSION } = JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'));

const PARTS = Object.freeze({
  BACKEND: 'backend',
  FRONTEND: 'frontend',
});

const CHOICES = {
  1: [PARTS.BACKEND, PARTS.FRONTEND],
  2: [PARTS.BACKEND],
  3: [PARTS.FRONTEND],
};

const JWT_SECRET_PLACEHOLDER = 'change-me-to-a-long-random-string';
const JWT_SECRET_BYTES = 48;

function parseArgs(argv) {
  const flags = new Set(argv.filter((arg) => arg.startsWith('--')));
  const projectName = argv.find((arg) => !arg.startsWith('--'));

  let parts = null;
  if (flags.has('--both')) parts = [PARTS.BACKEND, PARTS.FRONTEND];
  else if (flags.has('--backend')) parts = [PARTS.BACKEND];
  else if (flags.has('--frontend')) parts = [PARTS.FRONTEND];

  return {
    projectName,
    parts,
    shouldInstall: flags.has('--install') ? true : null,
    isVersionRequest: flags.has('--version') || argv.includes('-v'),
  };
}

async function askMissingAnswers({ projectName, parts, shouldInstall }) {
  // Not an interactive terminal (CI / scripts) -> use defaults instead of asking
  if (!stdin.isTTY) {
    return {
      projectName: projectName || 'my-app',
      parts: parts ?? CHOICES[1],
      shouldInstall: shouldInstall ?? false,
    };
  }

  const prompt = readline.createInterface({ input: stdin, output: stdout });

  try {
    const name = projectName || (await prompt.question('Project name: ')).trim() || 'my-app';

    let selectedParts = parts;
    if (!selectedParts) {
      console.log('\nWhat do you want to create?\n  1) Backend + Frontend\n  2) Backend only\n  3) Frontend only');
      const answer = (await prompt.question('Choose (1/2/3) [1]: ')).trim() || '1';
      selectedParts = CHOICES[answer] ?? CHOICES[1];
    }

    let install = shouldInstall;
    if (install === null) {
      const answer = (await prompt.question('Run npm install now? (y/n) [y]: ')).trim().toLowerCase();
      install = answer !== 'n';
    }

    return { projectName: name, parts: selectedParts, shouldInstall: install };
  } finally {
    prompt.close();
  }
}

/**
 * npm drops .gitignore files when publishing, so templates store it as _gitignore.
 */
function restoreGitignore(targetDir) {
  const placeholderPath = path.join(targetDir, '_gitignore');
  if (fs.existsSync(placeholderPath)) {
    fs.renameSync(placeholderPath, path.join(targetDir, '.gitignore'));
  }
}

function createEnvFile(targetDir, part) {
  const examplePath = path.join(targetDir, '.env.example');
  let envContent = fs.readFileSync(examplePath, 'utf8');

  if (part === PARTS.BACKEND) {
    const jwtSecret = crypto.randomBytes(JWT_SECRET_BYTES).toString('hex');
    envContent = envContent.replace(JWT_SECRET_PLACEHOLDER, jwtSecret);
  }

  fs.writeFileSync(path.join(targetDir, '.env'), envContent);
}

function copyTemplate({ part, targetDir }) {
  fs.cpSync(path.join(TEMPLATES_DIR, part), targetDir, { recursive: true });
  restoreGitignore(targetDir);
  createEnvFile(targetDir, part);
}

function runNpmInstall(targetDir) {
  console.log(`\n📦 Running npm install in ${targetDir} ...`);
  const result = spawnSync('npm', ['install'], { cwd: targetDir, stdio: 'inherit', shell: true });
  if (result.status !== 0) {
    console.warn(`⚠️  npm install failed in ${targetDir}. Run it manually later.`);
  }
}

function printNextSteps({ projectName, parts, isSinglePart, shouldInstall }) {
  console.log(`\n✅ Project "${projectName}" created (renode-pack v${CLI_VERSION}).\n\nNext steps:`);

  for (const part of parts) {
    const folder = isSinglePart ? projectName : `${projectName}/${part}`;
    console.log(`\n  [${part}]\n    cd ${folder}`);
    if (!shouldInstall) console.log('    npm install');
    if (part === PARTS.BACKEND) {
      console.log('    # set DB_* in .env and create the database in PostgreSQL first');
      console.log('    npm run migrate\n    npm run seed');
    }
    console.log('    npm run dev');
  }
  console.log('\nRead README.md in each folder for the full guide.\n');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.isVersionRequest) {
    console.log(`renode-pack v${CLI_VERSION}`);
    return;
  }

  const { projectName, parts, shouldInstall } = await askMissingAnswers(args);

  const projectDir = path.resolve(process.cwd(), projectName);
  if (fs.existsSync(projectDir) && fs.readdirSync(projectDir).length > 0) {
    console.error(`❌ Folder "${projectName}" already exists and is not empty.`);
    process.exit(1);
  }

  // One part -> files go straight into the project folder. Both -> project/backend + project/frontend
  const isSinglePart = parts.length === 1;
  for (const part of parts) {
    const targetDir = isSinglePart ? projectDir : path.join(projectDir, part);
    copyTemplate({ part, targetDir });
    if (shouldInstall) runNpmInstall(targetDir);
  }

  printNextSteps({ projectName, parts, isSinglePart, shouldInstall });
}

main().catch((error) => {
  console.error('❌', error.message);
  process.exit(1);
});
