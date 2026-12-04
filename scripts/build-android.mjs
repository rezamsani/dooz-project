import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, parseEnv } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const android = join(root, 'android');
const windows = process.platform === 'win32';
const localEnvFile = join(root, '.env.android');

function run(command, args, options) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} exited with status ${result.status ?? result.signal}.`);
}

function releaseSigning(env) {
  const { DOOZ_ANDROID_KEYSTORE, DOOZ_ANDROID_KEY_ALIAS, DOOZ_ANDROID_KEYSTORE_PASSWORD } = env;
  if (DOOZ_ANDROID_KEYSTORE || DOOZ_ANDROID_KEY_ALIAS || DOOZ_ANDROID_KEYSTORE_PASSWORD) {
    if (!DOOZ_ANDROID_KEYSTORE || !DOOZ_ANDROID_KEY_ALIAS || !DOOZ_ANDROID_KEYSTORE_PASSWORD) {
      throw new Error('Provide DOOZ_ANDROID_KEYSTORE, DOOZ_ANDROID_KEY_ALIAS and DOOZ_ANDROID_KEYSTORE_PASSWORD together.');
    }
    return { ...env, DOOZ_ANDROID_KEYSTORE: resolve(root, DOOZ_ANDROID_KEYSTORE) };
  }

  const savedSettings = join(android, 'keystore.properties');
  if (windows && existsSync(savedSettings)) {
    const { storeFile, keyAlias, storePasswordDpapi } = parseEnv(readFileSync(savedSettings, 'utf8'));
    if (storeFile && keyAlias && storePasswordDpapi) {
      const { status, stdout } = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', [
        '$ErrorActionPreference = "Stop"',
        '$secret = ConvertTo-SecureString $env:DOOZ_ANDROID_DPAPI',
        '$buffer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)',
        'try { [Console]::Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($buffer)) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($buffer); $secret.Dispose() }',
      ].join('; ')], {
        encoding: 'utf8',
        env: { ...env, DOOZ_ANDROID_DPAPI: storePasswordDpapi },
        windowsHide: true,
      });
      if (status !== 0 || !stdout) throw new Error('Cannot open the saved signing password. Use the original Windows account or provide the release signing environment variables.');
      return {
        ...env,
        DOOZ_ANDROID_KEYSTORE: resolve(android, storeFile),
        DOOZ_ANDROID_KEY_ALIAS: keyAlias,
        DOOZ_ANDROID_KEYSTORE_PASSWORD: stdout,
      };
    }
  }
  throw new Error('Release signing is missing. Configure the existing release keystore as described in README.md, or pass --debug for a test APK.');
}

function build() {
  const { values } = parseArgs({ options: { bazaar: { type: 'boolean' }, debug: { type: 'boolean' } } });
  const localEnv = existsSync(localEnvFile) ? parseEnv(readFileSync(localEnvFile, 'utf8')) : {};
  const env = { ...localEnv, ...process.env };
  for (const key of ['JAVA_HOME', 'ANDROID_HOME', 'ANDROID_SDK_ROOT', 'GRADLE_USER_HOME']) {
    if (env[key]) env[key] = resolve(root, env[key]);
  }
  const flavor = values.bazaar ? 'bazaar' : 'standalone';
  const configuration = values.debug ? 'debug' : 'release';
  const gradleEnv = values.debug ? env : releaseSigning(env);
  if (!values.debug && !existsSync(gradleEnv.DOOZ_ANDROID_KEYSTORE)) {
    throw new Error('The configured release keystore file was not found.');
  }

  run(process.execPath, [process.env.npm_execpath, 'run', 'android:sync'], { cwd: root, env });

  const task = `:app:assemble${values.bazaar ? 'Bazaar' : 'Standalone'}${values.debug ? 'Debug' : 'Release'}`;
  const executable = env.DOOZ_ANDROID_GRADLE
    ? resolve(root, env.DOOZ_ANDROID_GRADLE)
    : join(android, windows ? 'gradlew.bat' : 'gradlew');
  const initScript = env.DOOZ_ANDROID_GRADLE_INIT && resolve(root, env.DOOZ_ANDROID_GRADLE_INIT);
  const gradleArgs = [task, '--no-daemon', '--console=plain'];
  if (initScript) gradleArgs.push('--init-script', initScript);
  if (windows) {
    const initArg = initScript ? ' --init-script "%DOOZ_GRADLE_INIT_PATH%"' : '';
    run('cmd.exe', ['/d', '/v:off', '/s', '/c', `""%DOOZ_GRADLE_PATH%" ${gradleArgs.slice(0, 3).join(' ')}${initArg}"`], {
      cwd: android,
      env: { ...gradleEnv, DOOZ_GRADLE_PATH: executable, DOOZ_GRADLE_INIT_PATH: initScript ?? '' },
      windowsVerbatimArguments: true,
    });
  } else if (env.DOOZ_ANDROID_GRADLE) {
    run(executable, gradleArgs, { cwd: android, env: gradleEnv });
  } else {
    run('sh', [executable, ...gradleArgs], { cwd: android, env: gradleEnv });
  }

  const apk = join(android, 'app', 'build', 'outputs', 'apk', flavor, configuration, `app-${flavor}-${configuration}.apk`);
  const output = join(root, 'dist', 'apk');
  const filename = values.bazaar ? `dooz-bazaar-${configuration}.apk` : `dooz-${configuration}.apk`;
  mkdirSync(output, { recursive: true });
  const staging = mkdtempSync(join(output, '.build-'));
  const stagedApk = join(staging, filename);
  try {
    copyFileSync(apk, stagedApk);
    renameSync(stagedApk, join(output, filename));
  } finally {
    rmSync(stagedApk, { force: true });
    rmdirSync(staging);
  }
  console.log(`APK ready: dist/apk/${filename}`);
}

try {
  build();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
