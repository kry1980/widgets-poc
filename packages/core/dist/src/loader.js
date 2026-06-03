/**
 * Loader — IIFE entry point (§5.2 JavaScript Execution Sandboxing).
 *
 * The entire framework lives inside this IIFE. Nothing is written to window
 * except the single intentional public API: window.WidgetFramework.
 *
 * Usage in host page:
 *   <script type="module" src="dist/src/loader.js"></script>
 *   <div data-widget="hello-world" data-name="Ada"></div>
 */
import { register, lookup } from './registry.js';
import { mount } from './runtime.js';
(function WidgetFrameworkIIFE() {
    'use strict';
    function extractProps(el) {
        const props = {};
        for (const { name, value } of el.attributes) {
            if (name !== 'data-widget' && name.startsWith('data-')) {
                // data-my-prop → myProp
                const key = name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
                props[key] = value;
            }
        }
        return props;
    }
    function mountAll(root = document) {
        root.querySelectorAll('[data-widget]:not([data-wf-mounted])').forEach(el => {
            const name = el.getAttribute('data-widget');
            if (!name)
                return;
            const factory = lookup(name);
            if (!factory) {
                // Not yet registered — will be mounted when register() is called.
                return;
            }
            mount(el, factory, extractProps(el));
        });
    }
    // Mount widgets that exist at load time
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => mountAll());
    }
    else {
        mountAll();
    }
    // Mount widgets injected into the DOM after load (e.g. by SPAs or A/B test tools)
    const domObserver = new MutationObserver(() => mountAll());
    domObserver.observe(document.body, { childList: true, subtree: true });
    // Wrap register so that any late-arriving widget registration immediately
    // triggers a mount pass — handles the race where widget scripts load after
    // the framework's DOMContentLoaded has already fired (§5.2).
    function registerAndMount(name, factory) {
        register(name, factory);
        mountAll();
    }
    // Public API — single intentional global, keeps namespace pollution minimal (§5.2)
    window.WidgetFramework = { register: registerAndMount };
})();
