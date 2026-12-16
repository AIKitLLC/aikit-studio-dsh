import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { apply as hostApply } from '../lib/index.js'

function render({hostname='localhost',port='19387',protocol='http:',credentialless=true}={}) {
  let module
  function Frame() {}
  if(credentialless) Frame.prototype.credentialless=false
  const file=readFileSync(new URL('../lib/client.js',import.meta.url),'utf8')
  vm.runInNewContext(file,{window:{
    location:{hostname,port,protocol},HTMLIFrameElement:Frame,
    __ModuleLoader__:{load:payload=>{module=payload}},
  }})
  const plugin=module.factory(name=>{
    assert.equal(name,'react')
    return {createElement:(tag,props,...children)=>({tag,props,children})}
  })
  const seen={}
  plugin.apply({
    effect: fn=>fn(),
    sidebarRightTabs:{register:definition=>{seen.definition=definition}},
    slots:{
      inject:(slot,fn)=>{seen.slot=slot;return fn()},
      register:(entry,draw)=>{seen.entry=entry;seen.tree=draw()},
    },
  })
  assert.equal(seen.definition.guide[0].title(),'AI Kit Studio (demo)')
  assert.equal(seen.slot,'sidebar.right.pane.tab')
  assert.equal(seen.entry.key,seen.definition.id)
  return seen.tree
}

test('local supported DSH mounts a fixed credentialless sandbox without form copy',()=>{
  const tree=render()
  const iframe=tree.children.find(x=>x.tag==='iframe')
  assert.equal(iframe.props.src,undefined)
  const node={getAttribute(){return null},credentialless:false,
    set src(value){assert.equal(this.credentialless,true);this.url=value}}
  iframe.props.ref(node)
  assert.equal(node.url,'http://127.0.0.1:47623/studio')
  const unsupported={getAttribute(){return null},get credentialless(){return false},set credentialless(_){},set src(_){throw new Error('must not navigate')}}
  iframe.props.ref(unsupported)
  assert.equal(iframe.props.referrerPolicy,'no-referrer')
  assert.equal(iframe.props.sandbox,'allow-scripts allow-forms allow-same-origin')
  assert.doesNotMatch(JSON.stringify(tree),/"tag":"(?:form)"|Training reviewer/)
})

test('remote, HTTPS, same origin port, and unsupported browser do not embed',()=>{
  for(const options of [
    {hostname:'dsh.invalid'}, {protocol:'https:'}, {hostname:'127.0.0.1',port:'47623'}, {hostname:'127.0.0.1'}, {credentialless:false},
  ]) {
    const tree=JSON.stringify(render(options))
    assert.doesNotMatch(tree,/"tag":"iframe"/)
    assert.match(tree,/Open DSH at/)
  }
})

test('external preview link only offered across distinct loopback hostnames',()=>{
  const tree=render({hostname:'localhost',credentialless:false})
  const link=tree.children[0].children[1]
  assert.equal(link.props.href,'http://127.0.0.1:47623/studio')
  assert.equal(link.props.rel,'noopener noreferrer')
  assert.doesNotMatch(JSON.stringify(render({hostname:"127.0.0.1",credentialless:false})),/"tag":"a"/)
})

test('DSH Host half acquires no services or network access',()=>{
  assert.equal(hostApply(new Proxy({},{get(){throw new Error('unexpected access')}})),undefined)
})
