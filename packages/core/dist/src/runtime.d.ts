/**
 * Core runtime — implements the four defensive patterns from the paper:
 *
 *  1. Shadow DOM isolation  (§3.4)  — host CSS cannot reach widget internals
 *  2. Error boundary        (§5.3)  — unhandled widget errors stay inside the widget
 *  3. Fail-closed rendering (§5.4)  — on error, render nothing rather than broken UI
 *  4. DOM layer escalation  (§3.3)  — overlay() attaches portals directly to document.body
 */
import type { WidgetFactory, WidgetProps } from './types.js';
export declare function mount(hostElement: HTMLElement, factory: WidgetFactory, props: WidgetProps): void;
//# sourceMappingURL=runtime.d.ts.map