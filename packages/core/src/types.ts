/** All widget props are decoded from data-* attributes, so values are always strings. */
export type WidgetProps = Record<string, string>;

export interface WidgetRenderResult {
  html: string;
  styles?: string;
}

export interface WidgetContext {
  /** The widget's shadow root — use for querying internal DOM in onMount. */
  shadow: ShadowRoot;
  /**
   * DOM layer escalation (§3.3) — mounts an overlay directly on document.body
   * inside its own shadow root, escaping any host overflow:hidden or z-index context.
   * Returns a cleanup function; call it in onUnmount.
   */
  overlay(html: string, styles?: string): () => void;
}

export interface WidgetInstance {
  render(): WidgetRenderResult;
  onMount?(shadow: ShadowRoot): void;
  onUnmount?(): void;
}

export type WidgetFactory = (props: WidgetProps, context: WidgetContext) => WidgetInstance;

export interface WidgetFrameworkAPI {
  register(name: string, factory: WidgetFactory): void;
}

// Global augmentation — the single intentional window export from the framework.
declare global {
  interface Window {
    WidgetFramework: WidgetFrameworkAPI;
  }
}
