import { assertDefined } from "@repo/shared/assertion";
import { Previewer } from "../lib/Previewer";
import { useEffect, useRef } from "react";

interface PaginatedPreviewProps {
  htmlContent: string;
  styles:      Record<string,string>[];
}

export function PaginatedPreview({ htmlContent, styles }: PaginatedPreviewProps) {
  const container = useRef<HTMLDivElement | null>(null);
  const busy      = useRef<boolean | false>(false);
  const previewer = useRef<Previewer | null>(null);

  useEffect(() => {
    return () => clear();
  }, []);

  useEffect(() => {
    render(htmlContent);
  }, [htmlContent])

  async function render(htmlContent: string) {
    if (busy.current) return;

    busy.current = true;

    try {
      assertDefined(container.current, "Container should be mounted")
      const instance = previewer.current ?? new Previewer(container.current);
      previewer.current = instance;
      await instance.render(htmlContent, styles);
    } catch (error) {
      console.error('Failed to render preview', error);
      previewer.current?.clear();
    } finally {
      busy.current = false;
    }    
  }

  function clear() {
    previewer.current?.clear();
  }


  return (
    <aside
      className="w-1/2 min-h-0 overflow-y-scroll p-4 flex flex-col items-center"
      ref={container}
    ></aside>  
  );
}

