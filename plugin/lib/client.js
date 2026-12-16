// Browser module for the DSH 0.3.0-rc.3 closure-factory loader.
window.__ModuleLoader__.load({
  id: 'dsh-aikit-studio',
  factory(require) {
    const { createElement: h } = require('react')
    const id = 'dsh-aikit-studio'
    const kind = 'aikit-studio-fixture'
    const bodySlot = 'sidebar.right.pane.tab'
    const companion = 'http://127.0.0.1:47623/studio'
    function mountFrame(node) {
      if (!node || node.getAttribute('src') === companion) return
      // Use DOM ordering, not a React attribute: React can omit an empty
      // boolean property. Set isolation before issuing the first request.
      node.credentialless = true
      if (node.credentialless === true) node.src = companion
    }
    function Fixture() {
      // Require a distinct cookie hostname as well as a distinct origin:
      // different loopback ports alone do not isolate HTTP cookies.
      const localDsh = window.location.protocol === 'http:' &&
        window.location.hostname === 'localhost'
      const canEmbed = localDsh &&
        'credentialless' in window.HTMLIFrameElement.prototype
      // Do not provide direct navigation from DSH on 127.0.0.1: the browser
      // could attach a host-wide DSH cookie to a different loopback port.
      const open = window.location.hostname === 'localhost'
        ? h('a', {href: companion, target: '_blank', rel: 'noopener noreferrer'}, 'Open local AGUL companion')
        : null
      return h('section', {
        'aria-label': 'AI Kit Studio AGUL preview',
        style: {display: 'flex', flexDirection: 'column', width: '100%', height: '100%', minHeight: '22rem' },
      },
      h('p', {style: {paddingInline: '0.75rem'}}, 'Local AGUL preview. Synthetic data only. ', open),
      canEmbed ? h('iframe', {
        title: 'AI Kit Studio AGUL companion',
        ref: mountFrame,
        // AGUL uses the native submit event; companion CSP forbids form-action.

        sandbox: 'allow-scripts allow-forms allow-same-origin',
        referrerPolicy: 'no-referrer',
        style: {border: 0, flex: '1 1 auto', width: '100%', minHeight: '19rem'},
      }) : h('p', {role: 'status', style: {paddingInline: '0.75rem'}},
        'Open DSH at http://localhost (not 127.0.0.1) in a browser that supports credentialless frames. ' +
        'If a link is not shown, open the local companion in a separate browser profile.'))
    }
    function apply(ctx) {
      ctx.effect(() => ctx.sidebarRightTabs.register({
        id, kind, title: () => 'AI Kit Studio',
        guide: [{
          id: 'open', order: 90,
          title: () => 'AI Kit Studio (demo)',
          description: () => 'Open the local AGUL companion.',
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
