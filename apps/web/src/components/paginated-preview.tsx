import { assert, assertDefined } from "@repo/shared/assertion";
import { Previewer } from "../lib/Previewer";
import { useEffect, useRef } from "react";


interface PaginatedPreviewProps {
  htmlContent: string;
  styles:      Record<string,string>[];
}


export function PaginatedPreview({ htmlContent, ...props }: PaginatedPreviewProps) {
  const counter   = useRef(0);
  const container = useRef<HTMLDivElement | null>(null);
  const previewer = useRef<Previewer | null>(null);

  const pendingRender = useRef(false);
  const busy          = useRef<boolean>(false);

  useEffect(() => {
    return () => clear();
  }, []);

  useEffect(() => {
    const currContent = htmlContent;

    if (busy.current) {
      pendingRender.current = true;
      return;
    }

    render(currContent).then(_ => {
      assert(busy.current === false, "Should not be busy after render ends");
      pendingRender.current = false;
      render(htmlContent);
    }); 
  }, [htmlContent])
  
  async function render(htmlContent: string) {
    assertDefined(container.current, "Container should be mounted");
    assert(busy.current === false, "Renderer should not be busy");

    busy.current = true;

    try {
      const instance = previewer.current ?? new Previewer(container.current);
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
      ref={container}
    ></aside>  
  );
}
