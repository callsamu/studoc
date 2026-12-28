import { buildDocument } from "@/lib/document";
import type { PretextualElementsContent } from "@/lib/pretextual-elements";
import { PaginatedPreview } from "./paginated-preview";
import abntCss from '../abnt.css?raw';

interface DocumentPreviewProps {
  pretextual:  PretextualElementsContent;
  article:     string;
}

export function DocumentPreview({ pretextual, article }: DocumentPreviewProps) {
  const document = buildDocument({
    pretextual: pretextual,
    body: article,  
  });

  return (
    <PaginatedPreview
      htmlContent={document}
      styles={[{'abnt.css': abntCss}]}
    />
  ); 
}
