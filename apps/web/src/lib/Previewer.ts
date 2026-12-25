import { assert, assertDefined } from '@repo/shared/assertion';
import { Previewer as PagedJS, type StylesheetSource } from 'pagedjs';


export class Previewer {
  readonly container: HTMLElement;
  styleNodes: Set<HTMLStyleElement>;
  rendering: boolean;


  constructor (
    container: HTMLElement
  ) {
    this.container = container;
    this.rendering = false;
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
  private fixSplitAlignment(container: HTMLElement) {
    const marked = container.querySelectorAll(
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
  private markPreviewReady(container: HTMLElement) {
    container
      .querySelector<HTMLElement>(".pagedjs_pages")
      ?.setAttribute("data-preview-ready", "");
  }

  /**
   * Render `htmlContent` into the preview container.
   * TODO: make it more resilient by allow canceling if container isn't mounted at swap time
   *
   * Each stylesheet entry may be:
   * - a URL string, fetched by Paged.js (e.g. `'/styles/abnt.css'`), or
   * - a raw CSS map keyed by a URL-ish name
   *   (e.g. `{ 'abnt.css': abntCss }`).
   */
  async render(
    htmlContent: string,
    stylesheets: StylesheetSource[] = [],
  ) {
    assertDefined(this.container, "Preview container should be mounted");
    assert(!this.rendering, "Previewer should not render concurrently");

    const capture = this.recordStyles();
    const pager   = new PagedJS();

    const dummy = document.createElement('div');
    dummy.style.visibility = 'hidden';
    dummy.style.position   = 'fixed';
    dummy.style.zIndex     = '-111';
    document.body.appendChild(dummy);

    let renderSuccess = false;

    try {
      const result = await pager.preview(
        htmlContent,
        stylesheets,
        dummy,
      );

      assert(result.rendered === true, "should have rendered");
    
      this.container.replaceChildren(...dummy.children);
      this.fixSplitAlignment(this.container);
      this.markPreviewReady(this.container);
      renderSuccess = true;

      return {
        success:  result.rendered,
        time:     result.performance,
        pages:    result.total,
      };
    } finally {
      const dummyStyles = capture();

      if (renderSuccess) {
        this.clearStyles(this.styleNodes);
        this.styleNodes = dummyStyles;
      } else {
        this.clearStyles(dummyStyles);
      }

      this.rendering = false;
      dummy.remove();

      assert(this.rendering === false, "should not be in rendering state on exit");
    }
  }

  private clearStyles(nodes: Set<HTMLStyleElement>) {
    nodes.forEach(node => {
      nodes.delete(node);
      node.remove();
    });
  }

  clear() {
    assertDefined(this.container, "Preview container should be mounted");
    this.clearStyles(this.styleNodes);
    this.container.replaceChildren();
  }
}
