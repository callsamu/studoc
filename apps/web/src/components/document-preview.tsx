import { buildDocument, type BuildDocumentInput } from "@/lib/document";
import { PaginatedPreview, type PaginatedPreviewHandle } from "./paginated-preview";
import abntCss from '../abnt.css?raw';
import type { Ref } from "react";

interface DocumentPreviewProps extends BuildDocumentInput {
  ref?: Ref<PaginatedPreviewHandle>
}

export function DocumentPreview({ ref, ...props}: DocumentPreviewProps) {
  const buildInput = props;
  const document = buildDocument(buildInput);

  return (
    <PaginatedPreview
      ref={ref}
      htmlContent={document}
      styles={[{'abnt.css': abntCss}]}
    />
  ); 
}
