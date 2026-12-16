import {
  createLlmDecisionProvider, heuristicDecisions, mergeDecisions, parseOpenAPISync, planUi, summarizeOperations,
} from '@aikitstudio/agul-core';

export const sample = Object.freeze({
  work: Object.freeze({ title: 'Review the onboarding checklist', status: 'Waiting',
    owner: 'Training reviewer (sample)', nextAction: 'Check the revised checklist in a walkthrough.' }),
  context: Object.freeze({ workspace: 'Example Operations', source: 'Synthetic fixture',
    access: 'Read-only; no Studio connection' }),
});
const body = {
  type: 'object', additionalProperties: false, required: ['suggestion'],
  properties: { suggestion: {
    type: 'string', title: 'Suggested next action', minLength: 8, maxLength: 500,
    default: sample.work.nextAction,
  } },
};
const response = { '200': { description: 'Synthetic result' } };
const op = (operationId, summary) => ({ operationId, summary, tags: ['Studio'], responses: response });
const api = parseOpenAPISync({
  openapi: '3.0.3', info: { title: 'Studio fixture', version: '1' },
  paths: {
    '/api/work': { get: op('readWork', 'Work status') },
    '/api/context': { get: op('readContext', 'Workspace context') },
    '/api/suggestion-preview': { post: {
      ...op('previewSuggestion', 'Suggestion draft'),
      'x-agul-view': 'action', 'x-agul-submit': 'Preview draft',
      requestBody: { required: true, content: { 'application/json': { schema: body } } },
    } },
  },
});
const allowed = new Map([
  ['readWork', ['Work status', 'Current work']],
  ['readContext', ['Workspace context', 'Workspace details']],
  ['previewSuggestion', ['Suggestion draft', 'Draft proposal']],
]);

export async function decisionPlan(complete) {
  const baseline = heuristicDecisions(api);
  const fixed = new Map([...baseline].map(([id, item]) =>
    [id, { ...item, kind: 'action', label: allowed.get(id)[0] }]));
  let decisions = fixed;
  if (complete) {
    try {
      const provider = createLlmDecisionProvider({ complete, id: 'studio-dev-presentation' });
      const proposals = await provider.decide(summarizeOperations(api, fixed), {
        title: 'Studio fixture', version: '1', signal: AbortSignal.timeout(8000),
      });
      const seen = new Set();
      decisions = mergeDecisions(api, fixed, proposals.filter(({operationId, kind, label}) => {
        if (kind !== 'action' || !allowed.get(operationId)?.includes(label) || seen.has(operationId)) return false;
        seen.add(operationId);
        return true;
      }).map(({operationId, label}) => ({operationId, kind: 'action', label})));
    } catch {
      decisions = fixed;
    }
  }
  const pages = planUi(api, decisions).pages;
  return {
    version: 1,
    decisionSource: pages.some(p => p.decidedBy === 'provider') ? 'provider' : 'default',
    tabs: ['readWork', 'readContext', 'previewSuggestion'].map(id => {
      const page = pages.find(p => p.operationId === id);
      if (!page) throw new Error('Required operation absent');
      if (id === 'previewSuggestion') return { id, label: page.label, page: { ...page, submitLabel: 'Preview draft' } };
      return { id, label: page.label, record: id === 'readWork' ? sample.work : sample.context };
    }),
  };
}

// Explicit local-only opt-in. No provider runs unless the operator sets the model.
export function localCompletion(model) {
  if (!model) return undefined;
  if (!/^[A-Za-z0-9._:/-]{1,120}$/.test(model)) throw new Error('Invalid local model name');
  return async ({ system, prompt, schema, signal }) => {
    const reply = await fetch('http://127.0.0.1:11434/api/chat', {
      method: 'POST', redirect: 'error', signal, headers: {'content-type':'application/json'},
      body: JSON.stringify({model, stream:false, format:schema, options:{temperature:0,num_predict:384}, messages:[
        {role:'system',content:system + '\nKeep every kind as action. Pick labels only from: ' + JSON.stringify([...allowed])},
        {role:'user',content:prompt},
      ]}),
    });
    if (!reply.ok) throw new Error('Local model unavailable');
    const out = (await reply.json())?.message?.content;
    if (typeof out !== 'string' || out.length > 8192) throw new Error('Invalid local model output');
    return out;
  };
}

export function readDraft(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).length !== 1 || typeof input.suggestion !== 'string') return null;
  const draft = input.suggestion.trim();
  return draft.length >= 8 && draft.length <= 500 ? draft : null;
}
