import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { decisionPlan, readDraft, sample } from './model.mjs';
import { makeServer } from './server.mjs';

test('server uses the AGUL LLM adapter without exposing record values or honoring unapproved decisions', async () => {
  const plan = await decisionPlan(async req => {
    assert.ok(req.schema && req.signal);
    assert.doesNotMatch(req.prompt, /Training reviewer|Example Operations/);
    return JSON.stringify({decisions:[
      {operationId:'readWork',kind:'action',label:'Current work'},
      {operationId:'readContext',kind:'hidden',label:'Workspace details'},
      {operationId:'previewSuggestion',kind:'action',label:'<script>'},
      {operationId:'writeReal',kind:'action',label:'Send'},
    ]});
  });
  assert.equal(plan.decisionSource,'provider');
  assert.deepEqual(plan.tabs.map(t => t.label), ['Current work','Workspace context','Suggestion draft']);
  assert.equal(plan.tabs[2].page.apiEndpoint, '/api/suggestion-preview');
  assert.equal(plan.tabs[2].page.body.additionalProperties, false);
  assert.equal(plan.tabs[2].page.body.properties.suggestion.default, sample.work.nextAction);
  assert.equal(plan.tabs[2].page.decidedBy, 'spec');
  assert.deepEqual(plan.tabs[0].record, sample.work);
});

test('errors and malformed model output fall back to the same three safe tabs', async () => {
  const base = await decisionPlan();
  assert.equal(base.decisionSource,'default');
  assert.deepEqual(await decisionPlan(async () => {throw Error('offline');}),base);
  assert.deepEqual(await decisionPlan(async () => 'not JSON'),base);
  assert.deepEqual(base.tabs.map(t=>t.id), ['readWork','readContext','previewSuggestion']);
});

test('draft validation discards extra fields and normalizes only accepted input', () => {
  assert.equal(readDraft({suggestion:'  Review it first  '}),'Review it first');
  assert.equal(readDraft({suggestion:'Review it first', send:true}),null);
  assert.equal(readDraft({suggestion:'short'}),null);
  assert.equal(readDraft({suggestion:'x'.repeat(501)}),null);
});

test('user entry and nonpersistent suggestion endpoint use exact host and origin', async t => {
  const server = makeServer({getAssets: async () => 'fixture'});
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const page = await fetch(base+'/studio');
  assert.equal(page.status,200);
  assert.match(page.headers.get('content-security-policy'),/form-action 'none'/);
  assert.match(await page.text(),/AGUL dev/);
  const plan = await (await fetch(base+'/api/plan')).json();
  assert.equal(plan.tabs.length,3);
  const post = (origin, payload) => fetch(base+'/api/suggestion-preview',{
    method:'POST',headers:{'content-type':'application/json', ...(origin ? {origin} : {})},
    body:JSON.stringify(payload),
  });
  assert.equal((await post('https://example.com',{suggestion:'Review it first'})).status,403);
  assert.equal((await post(undefined,{suggestion:'Review it first'})).status,403);
  assert.equal((await post(base,{suggestion:'Review it first',write:true})).status,422);
  assert.equal((await post(base,{suggestion:'x'.repeat(5000)})).status,413);
  const result = await post(base,{suggestion:'Review it first'});
  assert.equal(result.status,200);
  assert.deepEqual(await result.json(),{state:'Draft only',suggestion:'Review it first',saved:false,sent:false});
  assert.deepEqual(await (await fetch(base+'/api/plan')).json(), plan);
  assert.equal((await fetch(base+'/api/execute')).status,404);
});
