import { assert, assertDefined } from '@repo/shared/assertion';
import { Previewer as PagedJS, type StylesheetSource } from 'pagedjs';


export class Previewer {
  readonly container: HTMLElement;
  styleNodes: Set<HTMLStyleElement>;

  rendering: boolean;
  rendered: boolean;


  constructor (
    container: HTMLElement
  ) {
    this.container = container;
    this.rendering = false;
    this.rendered = false;
    this.styleNodes = new Set();
  }

  private getStyleNodes() {
    return new Set(document.head.querySelectorAll("style"));
  }

  private recordStyles() {
    const before = this.getStyleNodes();

    return () => {
      const after = this.getStyleNodes();
      return after.difference(before);
    }
  }

  /**
   * Work around a Paged.js 0.4.3 split-alignment bug.
   *
   * When a page break lands on the first line of a block (e.g. a paragraph
   * that only fits on the next page), the break token is that block element
   * itself. Paged.js only tags its ancestors with `data-split-from`, so the
   * page's `Splits` handler finds no split block inside the page and applies
   * `data-align-last-split-element="justify"` to the outer container (here
   * `<article class="abnt">`). Since `text-align-last` is inherited, every
   * paragraph on the previous page then gets its last line justified.
   *
   * Containers that only wrap block children cannot be the text fragment
   * being continued, so clear the marker there and keep it on actual split
   * blocks (paragraphs, list items, etc., including ones whose text sits
   * entirely inside inline elements).
   */
  private fixSplitAlignment() {
    const marked = this.container.querySelectorAll(
      "[data-align-last-split-element='justify']",
    );

    for (const element of marked) {
      const hasDirectText = Array.from(element.childNodes).some(
        node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
      );
      const hasBlockChildren = Array.from(element.children).some(
        child => !getComputedStyle(child).display.startsWith("inline"),
      );

      if (!hasDirectText && hasBlockChildren) {
        element.removeAttribute("data-align-last-split-element");
        element.removeAttribute("data-last-split-element");
      }
    }
  }

  /**
   * Enable on-screen scaling only after Paged.js has measured the layout.
   * Paged.js uses `getBoundingClientRect()`, so an active CSS zoom during
   * pagination makes it compute scaled column widths and wrong page breaks.
   */
  private markPreviewReady() {
    this.container
      .querySelector<HTMLElement>(".pagedjs_pages")
      ?.setAttribute("data-preview-ready", "");
  }

  /**
   * Render `htmlContent` into the preview container.
   *
   * Each stylesheet entry may be:
   * - a URL string, fetched by Paged.js (e.g. `'/styles/abnt.css'`), or
   * - a raw CSS map keyed by a URL-ish name
   *   (e.g. `{ 'abnt.css': abntCss }`).
   */
  async render(
    htmlContent: string,
    stylesheets: StylesheetSource[] = [],
  ): Promise<number> {
    assertDefined(this.container, "Preview container should be mounted");
    assert(!this.rendering, "Previewer should not render concurrently");

    this.clear();
    const capture = this.recordStyles();
    const pager = new PagedJS();

    try {
      this.rendering = true;
      const result = await pager.preview(
        htmlContent,
        stylesheets,
        this.container,
      );

      console.debug(`Rendered ${result.total} in ${result.performance}ms`);
      assert(result.rendered === true, "should have rendered");
      this.fixSplitAlignment();
      this.markPreviewReady();
      this.rendered = true;

      return result.total;
    } finally {
      this.styleNodes = capture();
      this.rendering = false;
      if (!this.rendered) this.clear();

      assert(this.rendering === false, "should not be in rendering state on exit");
    }
  }

  clear() {
    assertDefined(this.container, "Preview container should be mounted");

    this.styleNodes.forEach(node => node.remove());
    this.styleNodes = new Set();
    this.container.replaceChildren();
    this.rendered = false;
  }

}
