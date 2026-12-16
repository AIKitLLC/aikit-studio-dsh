// Browser module for the DSH 0.3.0-rc.3 closure-factory loader.
window.__ModuleLoader__.load({
  id: 'dsh-aikit-studio',
  factory(require) {
    const { createElement: h } = require('react')
    const id = 'dsh-aikit-studio'
    const kind = 'aikit-studio-fixture'
    const bodySlot = 'sidebar.right.pane.tab'
    const examples = [
      ['Demo workspace', 'Example organization'],
      ['Demo project', 'Not connected'],
      ['Access', 'Fixture only; no credentials'],
      ['Sample work item', 'Review the demo intake form'],
      ['Waiting on', 'Training reviewer (sample)'],
      ['Next action', 'Read the sample checklist; no action is submitted.'],
    ]
    function Fixture() {
      return h('section', {
        'aria-label': 'AI Kit Studio fixture',
        style: { padding: '1.25rem', maxWidth: '32rem', lineHeight: 1.6, overflowWrap: 'anywhere' },
      },
      h('p', null, 'READ-ONLY DEMO'),
      h('h2', null, 'AI Kit Studio'),
      h('p', null, 'These examples are synthetic. This plugin does not connect to Studio.'),
      h('dl', null, examples.map(([label, value]) => h('div', {key: label},
        h('dt', null, h('strong', null, label)),
        h('dd', {style: {marginInlineStart: 0}}, value)))),
      h('p', null, h('a', {href: 'https://studio.ai-kit.net/', target: '_blank', rel: 'noopener noreferrer'}, 'Open AI Kit Studio')))
    }
    function apply(ctx) {
      ctx.effect(() => ctx.sidebarRightTabs.register({
        id, kind, title: () => 'AI Kit Studio',
        guide: [{
          id: 'open', order: 90,
          title: () => 'AI Kit Studio (demo)',
          description: () => 'Open the fixture-only sidebar.',
        }],
      }), 'aikit-studio: demo tab')
      ctx.effect(() => ctx.slots.inject(bodySlot, () => ctx.slots.register({
        name: bodySlot, key: id,
      }, Fixture)), 'aikit-studio: demo body')
    }
    return { apply, inject: ['slots', 'sidebarRightTabs'] }
  },
  meta: () => ({}),
})
