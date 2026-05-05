import { EventEmitter } from 'node:events'
import test from 'node:test'
import assert from 'node:assert/strict'

import { findGsdTools, run, splitQueryCommand } from '../src/cli.mjs'

test('splitQueryCommand expands dotted commands', () => {
  assert.deepEqual(splitQueryCommand('state.load'), ['state', 'load'])
  assert.deepEqual(splitQueryCommand('current-timestamp'), ['current-timestamp'])
})

test('findGsdTools prefers GSD_TOOLS_PATH', () => {
  assert.equal(
    findGsdTools({
      env: { GSD_TOOLS_PATH: '/tmp/custom-gsd-tools.cjs' },
      fileExists: (path) => path === '/tmp/custom-gsd-tools.cjs',
    }),
    '/tmp/custom-gsd-tools.cjs',
  )
})

test('query dispatches to gsd-tools with expanded args', () => {
  const calls = []
  const child = new EventEmitter()
  const spawnNode = (executable, args, options) => {
    calls.push({ executable, args, options })
    process.nextTick(() => child.emit('exit', 0, null))
    return child
  }

  return run(['query', 'state.load', '--raw'], {
    env: { GSD_TOOLS_PATH: '/tmp/gsd-tools.cjs' },
    fileExists: (path) => path === '/tmp/gsd-tools.cjs',
    spawnNode,
    stdio: 'pipe',
    stderr: { write() {} },
  }).then((code) => {
    assert.equal(code, 0)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].args[0], '/tmp/gsd-tools.cjs')
    assert.deepEqual(calls[0].args.slice(1), ['state', 'load', '--raw'])
  })
})
