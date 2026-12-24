// One QuickJS sandbox in its own thread, for lib/worktest/judge.ts: it posts 'ready', then answers each
// { src, ms } with { value } or { error }. Built-in calls such as indexOf never check the interrupt
// handler, so only ending the thread stops them; judge.ts does that.
// Plain JavaScript: Node loads this file itself, so nothing bundles it (see next.config).

import { parentPort } from 'node:worker_threads';
import variant from '@jitl/quickjs-singlefile-cjs-release-sync';
import { newQuickJSWASMModuleFromVariant, shouldInterruptAfterDeadline } from 'quickjs-emscripten-core';

const MEMORY_BYTES = 128 * 1024 * 1024;
const ERROR_CHARS = 500;
const VALUE_CHARS = 1_000_000;

function describe(error) {
  if (error && typeof error === 'object' && 'message' in error) {
    const { name, message } = error;
    if (message === 'interrupted') return 'Stopped: took too long (a slow algorithm or an endless loop).';
    return `${typeof name === 'string' ? name : 'Error'}: ${String(message)}`.slice(0, ERROR_CHARS);
  }
  return String(error).slice(0, ERROR_CHARS);
}

newQuickJSWASMModuleFromVariant(variant).then((QuickJS) => {
  const runtime = QuickJS.newRuntime();
  runtime.setMemoryLimit(MEMORY_BYTES);
  runtime.setMaxStackSize(1024 * 1024);
  const vm = runtime.newContext();
  // AI-written code often logs a demo call at the end; give it a console that prints nowhere.
  vm.evalCode('globalThis.console = { log() {}, info() {}, warn() {}, error() {}, debug() {} };');

  parentPort.on('message', ({ src, ms }) => {
    runtime.setInterruptHandler(shouldInterruptAfterDeadline(Date.now() + ms));
    let reply;
    try {
      const result = vm.evalCode(src);
      if (result.error) {
        reply = { error: describe(vm.dump(result.error)) };
        result.error.dispose();
      } else {
        const value = vm.dump(result.value);
        reply = typeof value === 'string' && value.length > VALUE_CHARS ? { error: 'The return value is too big.' } : { value };
        result.value.dispose();
      }
    } catch (error) {
      reply = { error: describe(error) }; // the host side failed, e.g. the sandbox ran out of memory
    }
    parentPort.postMessage(reply);
  });
  parentPort.postMessage('ready');
});
