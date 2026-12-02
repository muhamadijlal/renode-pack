#!/usr/bin/env node
/**
 * CLI untuk membuat project baru dari template.
 *
 *   npx create-starterpack my-app              -> ditanya mau pilih apa
 *   npx create-starterpack my-app --backend    -> hanya backend
 *   npx create-starterpack my-app --frontend   -> hanya frontend
 *   npx create-starterpack my-app --both       -> backend + frontend
 *   tambahkan --install untuk langsung npm install
 */
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { stdin, stdout } from 'node:process';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const TEMPLATES_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../templates');

const PARTS = Object.freeze({
  BACKEND: 'backend',
  FRONTEND: 'frontend',
});

const CHOICES = {
  1: [PARTS.BACKEND, PARTS.FRONTEND],
  2: [PARTS.BACKEND],
  3: [PARTS.FRONTEND],
};

const JWT_SECRET_BYTES = 48;

function parseArgs(argv) {
  const flags = new Set(argv.filter((arg) => arg.startsWith('--')));
  const projectName = argv.find((arg) => !arg.startsWith('--'));

  let parts = null;
  if (flags.has('--both')) parts = [PARTS.BACKEND, PARTS.FRONTEND];
  else if (flags.has('--backend')) parts = [PARTS.BACKEND];
  else if (flags.has('--frontend')) parts = [PARTS.FRONTEND];

  return { projectName, parts, shouldInstall: flags.has('--install') ? true : null };
}

async function askMissingAnswers({ projectName, parts, shouldInstall }) {
  // Bukan terminal interaktif (misal CI / script) -> pakai nilai default, jangan bertanya
  if (!stdin.isTTY) {
    return {
      projectName: projectName || 'my-app',
      parts: parts ?? CHOICES[1],
      shouldInstall: shouldInstall ?? false,
    };
  }

  const prompt = readline.createInterface({ input: stdin, output: stdout });

  try {
    const name = projectName || (await prompt.question('Nama project: ')).trim() || 'my-app';

    let selectedParts = parts;
    if (!selectedParts) {
      console.log('\nMau buat apa?\n  1) Backend + Frontend\n  2) Backend saja\n  3) Frontend saja');
      const answer = (await prompt.question('Pilih (1/2/3) [1]: ')).trim() || '1';
      selectedParts = CHOICES[answer] ?? CHOICES[1];
    }

    let install = shouldInstall;
    if (install === null) {
      const answer = (await prompt.question('Langsung npm install? (y/n) [y]: ')).trim().toLowerCase();
      install = answer !== 'n';
    }

    return { projectName: name, parts: selectedParts, shouldInstall: install };
  } finally {
    prompt.close();
  }
}

/**
 * npm membuang file .gitignore saat publish, jadi di template namanya _gitignore.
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
    envContent = envContent.replace('ganti-dengan-secret-access-yang-panjang', jwtSecret);
  }

  fs.writeFileSync(path.join(targetDir, '.env'), envContent);
}

function copyTemplate({ part, targetDir }) {
  fs.cpSync(path.join(TEMPLATES_DIR, part), targetDir, { recursive: true });
  restoreGitignore(targetDir);
  createEnvFile(targetDir, part);
}

function runNpmInstall(targetDir) {
  console.log(`\n📦 npm install di ${targetDir} ...`);
  const result = spawnSync('npm', ['install'], { cwd: targetDir, stdio: 'inherit', shell: true });
  if (result.status !== 0) {
    console.warn(`⚠️  npm install gagal di ${targetDir}. Jalankan manual nanti.`);
  }
}

function printNextSteps({ projectName, parts, isSinglePart, shouldInstall }) {
  console.log(`\n✅ Project "${projectName}" berhasil dibuat.\n\nLangkah selanjutnya:`);

  for (const part of parts) {
    const folder = isSinglePart ? projectName : `${projectName}/${part}`;
    console.log(`\n  [${part}]\n    cd ${folder}`);
    if (!shouldInstall) console.log('    npm install');
    if (part === PARTS.BACKEND) {
      console.log('    # sesuaikan DB_* di .env, buat database-nya dulu di PostgreSQL');
      console.log('    npm run migrate\n    npm run seed');
    }
    console.log('    npm run dev');
  }
  console.log('\nBaca README.md di tiap folder untuk penjelasan lengkap.\n');
}

async function main() {
  const answers = await askMissingAnswers(parseArgs(process.argv.slice(2)));
  const { projectName, parts, shouldInstall } = answers;

  const projectDir = path.resolve(process.cwd(), projectName);
  if (fs.existsSync(projectDir) && fs.readdirSync(projectDir).length > 0) {
    console.error(`❌ Folder "${projectName}" sudah ada dan tidak kosong.`);
    process.exit(1);
  }

  // 1 bagian -> isi langsung di folder project. 2 bagian -> project/backend & project/frontend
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
