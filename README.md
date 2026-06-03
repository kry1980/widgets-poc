# Widget Framework

A lightweight, framework-agnostic runtime for embeddable frontend widgets that must survive hostile host environments — arbitrary CSS resets, shared JavaScript globals, DOM mutations from third-party scripts, and aggressive browser extensions.

Built around the defensive execution model described in [*Design Patterns for Embeddable Frontend Widgets in Hostile Environments* (Dubey, 2026)](https://ssrn.com/abstract=6363258).

---

## Core concepts

Standard frontend code assumes ownership of its runtime: CSS scope, JS globals, DOM structure. Embeddable widgets have none of that. This framework treats the host page as an adversary by default and isolates widgets at every layer.

| Threat (§3.1) | Defense |
|---|---|
| Global CSS resets / `!important` overrides | Shadow DOM — widget styles are invisible to the host |
| JS global namespace collisions | ES module scope + single intentional `window.WidgetFramework` export |
| DOM mutation by third-party scripts | `data-wf-mounted` guard; `MutationObserver` for cleanup on host removal |
| Widget crash propagating to host page | Error boundary wraps every `render()` and `onMount()` call |
| Broken UI from partial render failure | Fail-closed: on error, the widget renders nothing rather than corrupted output |
| Overlay clipping from `overflow:hidden` ancestors | DOM layer escalation — overlays attach to `document.body` in their own shadow root |

---

## Monorepo structure

```
packages/
  core/                        @widget-framework/core
    src/
      types.ts                 Shared interfaces + window.WidgetFramework global augmentation
      registry.ts              Widget name → factory map (internal, never touches window)
      runtime.ts               mount(), Shadow DOM, error boundary, fail-closed, overlay()
      loader.ts                IIFE entry point — scans DOM, drives mounting, exposes public API
      index.ts                 Barrel re-export for consumers

  widget-hello-world/          @widget-framework/widget-hello-world
    src/
      index.ts                 HelloWorld widget — reference implementation

demo/
  index.html                   Hostile-environment test page
```

---

## Development

**Install dependencies:**

```sh
npm install
```

**Build all packages** (respects dependency order via TypeScript project references):

```sh
npm run build
```

**Incremental watch mode:**

```sh
npm run build:watch
```

**Type-check without emitting:**

```sh
npm run typecheck
```

---

## Usage

**Host page** — load the framework, then any widget scripts:

```html
<script type="module" src="/packages/core/dist/src/loader.js"></script>
<script type="module" src="/packages/widget-hello-world/dist/src/index.js"></script>

<div data-widget="hello-world" data-name="Ada Lovelace"></div>
```

Props are read from `data-*` attributes and camel-cased automatically (`data-my-prop` → `myProp`).

**Multiple instances** — each placeholder element mounts independently:

```html
<div data-widget="hello-world" data-name="Ada Lovelace"></div>
<div data-widget="hello-world" data-name="Grace Hopper"></div>
```

**Dynamic injection** — widgets added to the DOM after page load are mounted automatically via `MutationObserver`:

```js
const el = document.createElement('div');
el.setAttribute('data-widget', 'hello-world');
el.setAttribute('data-name', 'Dynamic');
document.body.appendChild(el);
```

---

## Writing a widget

A widget is a TypeScript module containing an IIFE that calls `window.WidgetFramework.register()`. Import types from `@widget-framework/core` — they are erased at compile time and produce no runtime dependency on the core package.

```ts
import type { WidgetFactory } from '@widget-framework/core';

(function () {
  'use strict';

  const factory: WidgetFactory = (props, context) => ({
    // Required — return { html, styles } strings.
    // Throw here to trigger fail-closed rendering.
    render() {
      return {
        html: `<div class="card">Hello, ${props.name}!</div>`,
        styles: `.card { font-family: system-ui; padding: 16px; }`,
      };
    },

    // Optional — called after the shadow root is populated.
    onMount(shadow) {
      shadow.querySelector('.card')!.addEventListener('click', () => {
        console.log('clicked');
      });
    },

    // Optional — called when the host element leaves the DOM.
    onUnmount() {},
  });

  if (window.WidgetFramework) {
    window.WidgetFramework.register('my-widget', factory);
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      window.WidgetFramework.register('my-widget', factory);
    });
  }
})();
```

Configure the widget's `tsconfig.json` to resolve the package import and reference core:

```json
{
  "compilerOptions": {
    "paths": {
      "@widget-framework/core": ["../core/src/index.ts"]
    }
  },
  "references": [{ "path": "../core" }]
}
```

### Overlay / portal API

For modals, toasts, or dropdowns that must escape `overflow:hidden` ancestors, use `context.overlay()`. It appends a new shadow-root-isolated container directly to `document.body` and returns a cleanup function.

```ts
onMount(shadow) {
  const removeOverlay = context.overlay(
    `<div class="toast">Message</div>`,
    `.toast { position: fixed; bottom: 24px; right: 24px; }`
  );
  // call removeOverlay() to tear it down
}
```

---

## Design patterns implemented

Each pattern maps directly to a section of the reference paper.

- **Shadow DOM isolation** (§3.4) — `runtime.ts` attaches a shadow root to every host element. Host CSS selectors cannot pierce it.
- **JS execution sandboxing** (§5.2) — `loader.ts` runs inside an ES module (implicit isolated scope). Only `window.WidgetFramework` is intentionally exported.
- **Error boundary** (§5.3) — `render()` and `onMount()` are wrapped in try/catch. A widget crash stays inside the widget.
- **Fail-closed rendering** (§5.4) — on any render error, `shadow.innerHTML = ''`. The widget disappears cleanly; the host page is unaffected.
- **DOM layer escalation** (§3.3) — `context.overlay()` creates portals on `document.body` to avoid stacking-context and clipping issues.
- **Scoped CSS** (§5.1) — all styles are injected inside the shadow root's `<style>` tag; they cannot affect the host page.

---

## Running the demo

```sh
npx serve .
# open http://localhost:3000/demo/index.html
```

The demo page deliberately applies aggressive host-page CSS — a global reset that forces `color: red !important` and `font-family: Comic Sans` on all elements, plus `overflow: hidden` on the widget containers. The widgets must render correctly despite all of it.
