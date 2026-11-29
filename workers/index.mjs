// These literal URLs are resolved by the consuming app's bundler, against its version of Monaco.
export function getWorker(_workerId, label) {
  switch (label) {
    case 'javascript':
    case 'typescript':
      return new Worker(new URL('monaco-editor-vue3/workers/ts.worker.js', import.meta.url), { type: 'module' });
    case 'json':
      return new Worker(new URL('monaco-editor-vue3/workers/json.worker.js', import.meta.url), { type: 'module' });
    case 'css':
    case 'scss':
    case 'less':
      return new Worker(new URL('monaco-editor-vue3/workers/css.worker.js', import.meta.url), { type: 'module' });
    case 'html':
    case 'handlebars':
    case 'razor':
      return new Worker(new URL('monaco-editor-vue3/workers/html.worker.js', import.meta.url), { type: 'module' });
    default:
      return new Worker(new URL('monaco-editor-vue3/workers/editor.worker.js', import.meta.url), { type: 'module' });
  }
}
