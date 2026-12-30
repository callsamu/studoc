import { buildDocument, type BuildDocumentInput } from "@/lib/document";
import { PaginatedPreview } from "./paginated-preview";
import abntCss from '../abnt.css?raw';

interface DocumentPreviewProps extends BuildDocumentInput {}

export function DocumentPreview(props: DocumentPreviewProps) {
  const buildInput = props;
  const document = buildDocument(buildInput);

  return (
    <PaginatedPreview
      htmlContent={document}
      styles={[{'abnt.css': abntCss}]}
    />
  ); 
}
