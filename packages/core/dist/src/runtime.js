/**
 * Core runtime — implements the four defensive patterns from the paper:
 *
 *  1. Shadow DOM isolation  (§3.4)  — host CSS cannot reach widget internals
 *  2. Error boundary        (§5.3)  — unhandled widget errors stay inside the widget
 *  3. Fail-closed rendering (§5.4)  — on error, render nothing rather than broken UI
 *  4. DOM layer escalation  (§3.3)  — overlay() attaches portals directly to document.body
 */
const ATTR_MOUNTED = 'data-wf-mounted';
export function mount(hostElement, factory, props) {
    if (hostElement.hasAttribute(ATTR_MOUNTED))
        return;
    hostElement.setAttribute(ATTR_MOUNTED, '');
    // 1. Shadow DOM — encapsulate CSS and markup from the host page (§3.4)
    const shadow = hostElement.attachShadow({ mode: 'open' });
    const context = {
        shadow,
        // DOM layer escalation (§3.3) — render an overlay directly on document.body.
        overlay(html, styles = '') {
            const wrapper = document.createElement('div');
            wrapper.setAttribute('data-wf-overlay', '');
            const overlayRoot = wrapper.attachShadow({ mode: 'open' });
            overlayRoot.innerHTML = buildDocument(html, styles);
            document.body.appendChild(wrapper);
            return () => document.body.removeChild(wrapper);
        },
    };
    // 2 + 3. Error boundary with fail-closed rendering (§5.3 + §5.4)
    let instance;
    try {
        instance = factory(props, context);
        const { html, styles = '' } = instance.render();
        shadow.innerHTML = buildDocument(html, styles);
    }
    catch (err) {
        reportError(hostElement, err);
        shadow.innerHTML = '';
        return;
    }
    if (typeof instance.onMount === 'function') {
        try {
            instance.onMount(shadow);
        }
        catch (err) {
            reportError(hostElement, err);
        }
    }
    // Cleanup on host removal — avoids memory leaks from overlay portals (§3.3 trade-off)
    const observer = new MutationObserver(() => {
        var _a;
        if (!document.contains(hostElement)) {
            observer.disconnect();
            try {
                (_a = instance.onUnmount) === null || _a === void 0 ? void 0 : _a.call(instance);
            }
            catch (_) { /* swallow */ }
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
}
function buildDocument(html, styles) {
    return styles ? `<style>${styles}</style>${html}` : html;
}
function reportError(hostElement, err) {
    var _a;
    const name = (_a = hostElement.getAttribute('data-widget')) !== null && _a !== void 0 ? _a : 'unknown';
    console.error(`[widget-framework] Error in widget "${name}":`, err);
}
