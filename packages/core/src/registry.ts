import type { WidgetFactory } from './types.js';

const _registry = new Map<string, WidgetFactory>();

export function register(name: string, factory: WidgetFactory): void {
  if (_registry.has(name)) {
    console.warn(`[widget-framework] Overwriting already-registered widget: "${name}"`);
  }
  _registry.set(name, factory);
}

export function lookup(name: string): WidgetFactory | null {
  return _registry.get(name) ?? null;
}
