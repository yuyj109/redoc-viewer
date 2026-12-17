import React, { lazy, Suspense, useState, useMemo, useEffect } from 'react';
import { CORE_SCHEMA, binaryTag, load, mergeTag, omapTag, pairsTag, setTag, timestampTag } from 'js-yaml';
import './App.css';

const RedocStandalone = lazy(async () => ({ default: (await import('redoc')).RedocStandalone }));

// Keep the YAML tags supported by js-yaml 4's default schema.
const yamlSchema = CORE_SCHEMA.withTags(mergeTag, timestampTag, binaryTag, omapTag, pairsTag, setTag);

const useQuery = () => {
  const { search } = window.location;
  return useMemo(() => new URLSearchParams(search), [search]);
};

let mermaidDiagramId = 0;

function renderMermaidInRedoc() {
  // Redoc内のmermaidコードブロックをSVGに変換
  const codeBlocks = document.querySelectorAll('pre[data-language="mermaid"], code[data-language="mermaid"], code.language-mermaid');
  codeBlocks.forEach(async (block) => {
    const parent = block.matches('pre') ? block : block.parentElement;
    if (!parent || parent.getAttribute('data-mermaid-rendered')) return;
    parent.setAttribute('data-mermaid-rendered', 'pending');
    const chart = block.textContent || '';
    try {
      const { default: mermaid } = await import('mermaid');
      const { svg } = await mermaid.render(`redoc-mermaid-${mermaidDiagramId++}`, chart);
      const wrapper = document.createElement('div');
      wrapper.innerHTML = svg;
      parent.replaceWith(wrapper);
    } catch (e) {
      parent.setAttribute('data-mermaid-rendered', 'error');
    }
  });
}

function App() {
  const query = useQuery();
  const url = query.get('url');
  const [file, setFile] = useState('');
  const [selectedName, setSelectedName] = useState('');

  const isJson = (str: string) => {
    try {
      JSON.parse(str);
    } catch (e) {
      return false;
    }
    return true;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (e.target.files) {
        const fileReader = new FileReader();
        fileReader.readAsText(e.target.files[0], 'UTF-8');
        setSelectedName(e.target.files[0].name);
        fileReader.onloadend = (readerEvent: ProgressEvent<FileReader>) => {
          if (readerEvent?.target?.result) {
            let result = readerEvent.target.result.toString();
            if (!isJson(result)) {
              result = JSON.stringify(load(result, { schema: yamlSchema }));
            }
            setFile(result);
          }
        };
      }
    } catch {
      setFile('');
      setSelectedName('');
    }
  };

  useEffect(() => {
    // Redoc の非同期描画やページ切り替えで追加された図も変換する
    const observer = new MutationObserver(renderMermaidInRedoc);
    observer.observe(document.body, { childList: true, subtree: true });
    renderMermaidInRedoc();
    return () => observer.disconnect();
  }, [file, url]);

  const specUrl = url && /https:\/\/.*\.[json|y?ml]/.test(url) ? url : undefined;

  return (
    <div>
      {!specUrl && (
        <>
          <div className="app">
            <div className="parent">
              <div className="file-upload">
                <h3> {selectedName || 'Click box to upload'}</h3>
                <input type="file" onChange={handleChange} />
              </div>
            </div>
          </div>
          <br />
        </>
      )}
      {(specUrl || file) && (
        <Suspense fallback={<p role="status">Loading API documentation…</p>}>
          <RedocStandalone
            {...(specUrl ? { specUrl } : { spec: JSON.parse(file) })}
            options={{ disableTelemetry: true }}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
