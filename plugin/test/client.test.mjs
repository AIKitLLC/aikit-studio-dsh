import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { apply as hostApply } from '../lib/index.js'

test('client loader mounts the exact keyed fixture and leaves it read-only', () => {
  const file = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
  let module
  vm.runInNewContext(file, {window:{__ModuleLoader__:{load: payload => { module = payload }}}})
  assert.equal(module.id, 'dsh-aikit-studio')
  const plugin = module.factory(name => {
    assert.equal(name, 'react')
    return {createElement: (tag, props, ...children) => ({tag, props, children})}
  })
  const seen = {}
  plugin.apply({
    effect: fn => fn(),
    sidebarRightTabs: {register: definition => {seen.definition = definition}},
    slots: {
      inject: (name, fn) => {seen.injected = name; return fn()},
      register: (entry, draw) => {seen.entry = entry; seen.tree = draw()},
    },
  })
  assert.equal(seen.definition.guide[0].title(), 'AI Kit Studio (demo)')
  assert.equal(seen.injected, 'sidebar.right.pane.tab')
  assert.equal(seen.entry.name, seen.injected)
  assert.equal(seen.entry.key, seen.definition.id)
  const tree = JSON.stringify(seen.tree)
  assert.match(tree, /READ-ONLY DEMO/)
  assert.match(tree, /synthetic/)
  assert.match(tree, /no credentials/)
  assert.match(tree, /Training reviewer/)
  const links = seen.tree.children.flatMap(node => node.children ?? []).filter(node => node.tag === 'a')
  assert.equal(links.length, 1)
  assert.equal(links[0].props.href, 'https://studio.ai-kit.net/')
  assert.equal(links[0].props.rel, 'noopener noreferrer')
  assert.doesNotMatch(tree, /"tag":"(?:button|form|iframe)"/)
})

test('host half acquires no services and performs no operation', () => {
  assert.equal(hostApply(new Proxy({}, {get: () => { throw new Error('unexpected access') }})), undefined)
})
