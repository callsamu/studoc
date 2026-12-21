// Type declarations for `pagedjs` (the package ships no .d.ts files).
// Covers the exports of pagedjs/src/index.js, with docs for Previewer.preview.

declare module 'pagedjs' {
  /**
   * A stylesheet source accepted by {@link Previewer.preview}.
   *
   * - `string` — a URL. Paged.js fetches it with an XHR `GET` and uses the
   *   response text (resolved relative to the page).
   * - `Record<string, string>` — **raw CSS text** keyed by a URL-ish name,
   *   e.g. `{ 'abnt.css': cssString }`. Nothing is fetched; the key is only
   *   used as the sheet's `href` (base URL for resolving `@import`s inside).
   */
  export type StylesheetSource = string | Record<string, string>;

  /** Size descriptor reported by an `@page` rule with an explicit `size`. */
  export interface PageSize {
    width: { value: number; unit: string };
    height: { value: number; unit: string };
    format?: string;
    orientation?: string;
  }

  /** The rendered flow returned by the chunker (and by `preview()`). */
  export interface Flow {
    /** Rendered `.pagedjs_page` elements. */
    pages: HTMLElement[];
    /** Number of pages rendered. */
    total: number;
    /** Milliseconds spent laying out the flow. */
    performance: number;
    /** Detected page size (`width`/`height`/`format`/`orientation`). */
    size: PageSize;
    /** Whether rendering has completed. */
    rendered: boolean;
  }

  export class Chunker {
    constructor(content?: unknown, renderTo?: HTMLElement, options?: Record<string, unknown>);
    pages: HTMLElement[];
    total: number;
    flow(content: unknown, renderTo?: HTMLElement): Promise<Flow>;
  }

  export class Polisher {
    constructor(setup?: boolean);
    /**
     * Adds stylesheets. Each argument is either a URL to fetch or a
     * `{ [href]: cssText }` object whose value is raw CSS (no fetch).
     */
    add(...sources: StylesheetSource[]): Promise<void>;
    setup(): CSSStyleSheet;
    insert(text: string): HTMLStyleElement;
    destroy(): void;
  }

  export class Handler {
    constructor(chunker: Chunker, polisher: Polisher, caller: Handler);
    chunk?(content: unknown, chunk: unknown): Promise<void> | void;
    render?(pages: unknown[]): Promise<void> | void;
    afterPageLayout?(pageElement: Element, page: unknown): void;
    afterRendered?(pages: Element[]): void;
    beforePreview?(content: unknown, renderTo: unknown): Promise<void> | void;
  }

  /**
   * Paged.js document renderer. Turns a continuous HTML flow into paged
   * media (`.pagedjs_page` elements) inside a container.
   *
   * Emits events (EventEmitter API): `'rendered'` (Flow), `'page'`,
   * `'size'`, `'atpages'`, `'rendering'`.
   *
   * @example Raw CSS (no network request):
   * ```ts
   * import { Previewer } from 'pagedjs';
   * import abntCss from './abnt.css?raw';
   *
   * const previewer = new Previewer();
   * const flow = await previewer.preview(
   *   '<article class="abnt"><h1>Title</h1><p>…</p></article>',
   *   [{ 'abnt.css': abntCss }],
   *   document.getElementById('preview')!,
   * );
   * console.log(flow.total, 'pages');
   * ```
   *
   * @example URL stylesheet (fetched):
   * ```ts
   * await previewer.preview(html, ['/styles/abnt.css'], container);
   * ```
   */
  export class Previewer {
    constructor(options?: Record<string, unknown>);
    chunker?: Chunker;
    polisher?: Polisher;

    /**
     * Paginates a document and renders it into `renderTo`.
     *
     * @param content  HTML source to paginate: an HTML string, or a DOM node
     *                 (e.g. a `DocumentFragment` / element) to use as the flow.
     *                 When omitted (`undefined`/falsy), the current `document.body`
     *                 is wrapped into a `<template data-ref="pagedjs-content">`
     *                 and used as the content.
     * @param stylesheets  Stylesheets to apply, in order. Pass `undefined`/`null`
     *                 to auto-collect the page's `<link rel="stylesheet">` and
     *                 inline `<style>` elements (ignoring `media~="screen"` and
     *                 `[data-pagedjs-ignore]`) and remove them from the DOM.
     *                 Each explicit entry may be:
     *                 - a **URL string** — fetched via XHR and its text parsed; or
     *                 - a **`{ name: cssText }` object** — used directly as raw
     *                   CSS without any request. `@import` rules inside it are
     *                   fetched relative to `name` (so give a real-URL-ish key).
     * @param renderTo  Element that receives the `.pagedjs_pages` wrapper.
     *                 When omitted, it is appended to `document.body`.
     * @returns Resolves to the rendered flow: `pages` (array of page elements),
     *          `total` (page count), `performance` (ms spent laying out),
     *          and `size` (detected page size). The same object is also emitted
     *          as the `'rendered'` event.
     *
     * @throws {Error} When a fetched stylesheet URL fails to load, or when the
     *                 content/rendering skeleton is invalid.
     */
    preview(
      content?: string | Node | DocumentFragment | null,
      stylesheets?: StylesheetSource[] | null,
      renderTo?: Element | null,
    ): Promise<Flow>;

    /** Hooks run through the preview lifecycle (advanced use). */
    hooks: {
      beforePreview: { trigger(...args: unknown[]): Promise<void> };
      afterPreview: { trigger(...args: unknown[]): Promise<void> };
    };

    /** Registers a custom Paged.js handler class (advanced use). */
    registerHandlers(...handlers: unknown[]): void;

    /** EventEmitter-style subscription, e.g. `on('rendered', flow => …)`. */
    on(event: string, listener: (...args: any[]) => void): this;
    off(event: string, listener: (...args: any[]) => void): this;
    emit(event: string, ...args: unknown[]): boolean;
  }

  export const registeredHandlers: Record<string, unknown>;
  export function registerHandlers(...handlers: unknown[]): void;
  export function initializeHandlers(
    chunker: Chunker,
    polisher: Polisher,
  ): Handler;
}
