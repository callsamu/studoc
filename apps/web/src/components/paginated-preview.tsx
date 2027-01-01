import { assert, assertDefined } from "@repo/shared/assertion";
import { Previewer } from "../lib/Previewer";
import { useEffect, useImperativeHandle, useRef } from "react";
import type { Ref } from "react";


export const SYNC_ANCHOR_DATA_ATTR = "anchor-id"
const SYNC_ANCHOR_ATTR = `data-${SYNC_ANCHOR_DATA_ATTR}`;


export interface PaginatedPreviewHandle {
  scrollToAnchor: (anchorId: string) => void;
}

export interface PaginatedPreviewProps {
  htmlContent: string;
  styles:      Record<string,string>[];
  ref?:         Ref<PaginatedPreviewHandle>;
}


export function PaginatedPreview({ ref, htmlContent, ...props }: PaginatedPreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const previewer = useRef<Previewer | null>(null);

  const pendingRender = useRef<string | null>(null);
  const busy          = useRef<boolean>(false);

  useImperativeHandle(ref, () => ({
    scrollToAnchor(anchorId) {
      const container = containerRef.current;
      assertDefined(container, "Container should be mounted");

      const escaped = CSS.escape(anchorId);
      const element = container.querySelector(
        `[${SYNC_ANCHOR_ATTR}=${escaped}]`     
      );

      if (element == null) {
        console.debug("Could not found anchor in preview: ", anchorId);
        return;
      }

      const rect = container.getBoundingClientRect();
      const targetTop = rect.top;
      const height = rect.height;
      const elementTop = element.getBoundingClientRect().top;
      const offset = container.scrollTop + elementTop - targetTop - height / 2;

      container.scroll({ top: offset });
    }
  }), [])

  useEffect(() => {
    return () => clear();
  }, []);

  useEffect(() => {
    if (busy.current) {
      pendingRender.current = htmlContent;
      return;
    }

    render(htmlContent).then(() => {
      if (pendingRender.current === null) return;
      assert(busy.current === false, "Should be called when renderer is not busy");
      render(pendingRender.current);
      pendingRender.current = null;
    });
  }, [htmlContent])

  
  async function render(htmlContent: string) {
    assertDefined(containerRef.current, "Container should be mounted");
    assert(busy.current === false, "Renderer should not be busy");

    busy.current = true;

    try {
      const instance = previewer.current ?? new Previewer(containerRef.current);
      previewer.current = instance;
      return await instance.render(htmlContent, props.styles);
    } finally {
      busy.current = false;
    }    
  }

  function clear() {
    previewer.current?.clear();
  }

  return (
    <aside
      className="min-h-0 overflow-y-scroll p-4 flex flex-col items-center"
      ref={containerRef}
    ></aside>  
  );
}
