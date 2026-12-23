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
