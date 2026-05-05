import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export function splitQueryCommand(command) {
  if (!command) {
    throw new Error('Usage: gsd-sdk query <command> [args]')
  }

  // GSD workflows use canonical dotted commands, e.g. init.plan-phase.
  // gsd-tools.cjs remains the compatibility backend and accepts space form.
  if (command.includes('.')) {
    return command.split('.').filter(Boolean)
  }

  return [command]
}

export function findGsdTools({
  env = process.env,
  home = homedir(),
  fileExists = existsSync,
} = {}) {
  const candidates = [
    env.GSD_TOOLS_PATH,
    join(home, '.codex/get-shit-done/bin/gsd-tools.cjs'),
    join(home, '.claude/get-shit-done/bin/gsd-tools.cjs'),
  ].filter(Boolean)

  return candidates.find((candidate) => fileExists(candidate)) ?? null
}

export function findSdkCli({
  env = process.env,
  cwd = process.cwd(),
  fileExists = existsSync,
} = {}) {
  const candidates = [
    env.GSD_SDK_CLI_PATH,
    join(cwd, 'node_modules/@gsd-build/sdk/dist/cli.js'),
    join(packageRoot, 'node_modules/@gsd-build/sdk/dist/cli.js'),
  ].filter(Boolean)

  const directMatch = candidates.find((candidate) => fileExists(candidate))
  if (directMatch) {
    return directMatch
  }

  try {
    return require.resolve('@gsd-build/sdk/dist/cli.js')
  } catch {
    return null
  }
}

export async function run(args, {
  cwd = process.cwd(),
  env = process.env,
  stdio = 'inherit',
  stderr = process.stderr,
  fileExists = existsSync,
  spawnNode = spawn,
} = {}) {
  if (args[0] === 'query') {
    return runQuery(args, { cwd, env, stdio, stderr, fileExists, spawnNode })
  }

  const sdkCli = findSdkCli({ env, cwd, fileExists })
  if (!sdkCli) {
    stderr.write(
      'gsd-sdk: cannot find @gsd-build/sdk CLI. Install @gsd-build/sdk or set GSD_SDK_CLI_PATH.\n',
    )
    return 1
  }

  return runNode(sdkCli, args, { cwd, env, stdio, spawnNode })
}

async function runQuery(args, options) {
  const { cwd, env, stdio, stderr, fileExists, spawnNode } = options

  let queryArgs
  try {
    const [, command, ...rest] = args
    queryArgs = [...splitQueryCommand(command), ...rest]
  } catch (error) {
    stderr.write(`${error.message}\n`)
    return 1
  }

  const gsdTools = findGsdTools({ env, fileExists })
  if (!gsdTools) {
    stderr.write('gsd-sdk query: cannot find gsd-tools.cjs. Set GSD_TOOLS_PATH.\n')
    return 1
  }

  return runNode(gsdTools, queryArgs, { cwd, env, stdio, spawnNode })
}

function runNode(scriptPath, scriptArgs, { cwd, env, stdio, spawnNode }) {
  return new Promise((resolvePromise) => {
    const child = spawnNode(process.execPath, [scriptPath, ...scriptArgs], {
      cwd,
      env,
      stdio,
    })

    child.on('error', (error) => {
      process.stderr.write(`${error.message}\n`)
      resolvePromise(1)
    })

    child.on('exit', (code, signal) => {
      if (signal) {
        process.kill(process.pid, signal)
        return
      }

      resolvePromise(code ?? 0)
    })
  })
}
