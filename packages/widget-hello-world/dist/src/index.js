/**
 * HelloWorld widget — demonstrates the framework patterns:
 *
 *  - Scoped CSS (all selectors are local; Shadow DOM prevents bleed)   (§5.1)
 *  - Fail-closed: an intentional error path to test the error boundary  (§5.4)
 *  - Overlay via DOM layer escalation (click "Show toast")              (§3.3)
 *  - onMount / onUnmount lifecycle for event listener cleanup
 */
(function () {
    'use strict';
    const helloWorldFactory = (props, context) => {
        var _a;
        const name = (_a = props['name']) !== null && _a !== void 0 ? _a : 'World';
        const failMode = props['failMode'] === 'true';
        let removeOverlay = null;
        return {
            render() {
                if (failMode) {
                    throw new Error('Simulated widget failure (data-fail-mode="true")');
                }
                const html = `
          <div class="hw-card">
            <h2 class="hw-title">Hello, ${escapeHtml(name)}!</h2>
            <p class="hw-subtitle">Running inside a Shadow DOM — host CSS cannot reach here.</p>
            <button class="hw-btn" id="hw-toast-btn">Show overlay toast</button>
          </div>
        `;
                const styles = `
          :host { display: block; }

          .hw-card {
            font-family: system-ui, sans-serif;
            background: #1e1e2e;
            color: #cdd6f4;
            border-radius: 12px;
            padding: 24px 28px;
            max-width: 420px;
            box-shadow: 0 4px 24px rgba(0,0,0,.35);
          }

          .hw-title {
            margin: 0 0 8px;
            font-size: 1.5rem;
            color: #89b4fa;
          }

          .hw-subtitle {
            margin: 0 0 18px;
            font-size: 0.9rem;
            color: #a6adc8;
          }

          .hw-btn {
            padding: 8px 18px;
            background: #89b4fa;
            color: #1e1e2e;
            border: none;
            border-radius: 6px;
            font-size: 0.9rem;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.15s;
          }

          .hw-btn:hover { background: #b4befe; }
        `;
                return { html, styles };
            },
            onMount(shadow) {
                const btn = shadow.getElementById('hw-toast-btn');
                btn.addEventListener('click', () => {
                    if (removeOverlay)
                        return;
                    const toastHtml = `
            <div class="toast">
              Widget toast — rendered at the top of the DOM stack,
              above any host-page stacking context.
              <button id="close-btn">✕</button>
            </div>
          `;
                    const toastStyles = `
            .toast {
              position: fixed;
              bottom: 28px;
              right: 28px;
              background: #313244;
              color: #cdd6f4;
              font-family: system-ui, sans-serif;
              font-size: 0.875rem;
              padding: 14px 18px;
              border-radius: 8px;
              box-shadow: 0 6px 24px rgba(0,0,0,.5);
              display: flex;
              align-items: center;
              gap: 12px;
              z-index: 2147483647;
              animation: slide-in 0.2s ease;
            }
            @keyframes slide-in {
              from { transform: translateY(16px); opacity: 0; }
              to   { transform: translateY(0);    opacity: 1; }
            }
            #close-btn {
              background: none;
              border: none;
              color: #a6adc8;
              font-size: 1rem;
              cursor: pointer;
              padding: 0;
            }
          `;
                    removeOverlay = context.overlay(toastHtml, toastStyles);
                    const overlayEl = document.querySelector('[data-wf-overlay]:last-of-type');
                    if (overlayEl === null || overlayEl === void 0 ? void 0 : overlayEl.shadowRoot) {
                        overlayEl.shadowRoot.getElementById('close-btn')
                            .addEventListener('click', () => {
                            removeOverlay();
                            removeOverlay = null;
                        });
                    }
                });
            },
            onUnmount() {
                if (removeOverlay) {
                    removeOverlay();
                    removeOverlay = null;
                }
            },
        };
    };
    function escapeHtml(str) {
        return str.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
    if (window.WidgetFramework) {
        window.WidgetFramework.register('hello-world', helloWorldFactory);
    }
    else {
        document.addEventListener('DOMContentLoaded', () => {
            window.WidgetFramework.register('hello-world', helloWorldFactory);
        });
    }
})();
export {};
