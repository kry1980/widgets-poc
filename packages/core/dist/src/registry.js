const _registry = new Map();
export function register(name, factory) {
    if (_registry.has(name)) {
        console.warn(`[widget-framework] Overwriting already-registered widget: "${name}"`);
    }
    _registry.set(name, factory);
}
export function lookup(name) {
    var _a;
    return (_a = _registry.get(name)) !== null && _a !== void 0 ? _a : null;
}
