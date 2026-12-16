import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Tabs, ConfigProvider} from 'antd';
import {ActionView, AgulRuntimeProvider, ResultView} from '@aikitstudio/agul-react';

function App() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch('/api/plan', {credentials:'omit',redirect:'error'}).then(r => {
      if (!r.ok) throw new Error('Unavailable');
      return r.json();
    }).then(setData).catch(() => setFailed(true));
  }, []);
  if (failed) return <p role="alert">Preview unavailable.</p>;
  if (!data) return <p role="status">Loading AGUL preview…</p>;
  const runtime = {baseUrl:location.origin, routeBase:'', schemas:{}, fetch:(url, init) => {
    if (url !== location.origin + '/api/suggestion-preview' || init?.method !== 'POST') {
      return Promise.reject(new Error('Action not available in dev.'));
    }
    return fetch(url, {...init, credentials:'omit',redirect:'error'});
  }};
  const items = data.tabs.map((t) => ({key:t.id, label:t.label, children:t.page
    ? <><p>Preview only. Nothing is saved, sent, or executed.</p><ActionView page={t.page} appearance="chat" renderResult={value => <ResultView value={value} />} /></>
    : <ResultView value={t.record} />} ));
  return <ConfigProvider componentSize="small"><h1>AI Kit Studio</h1>
    <p>Synthetic data · AGUL · {data.decisionSource === 'provider' ? 'Server model presentation' : 'Server default presentation'}</p>
    <AgulRuntimeProvider value={runtime}><Tabs items={items}/></AgulRuntimeProvider>
  </ConfigProvider>;
}
createRoot(document.getElementById('app')).render(<App />);
