// Accepted contract document types; the stored content type comes from this list, never the browser.
const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
  rtf: "application/rtf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};
export function validateContractFile(file: File): { safeName: string; contentType: string } {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  const contentType = TYPES[ext];
  if (!contentType) throw new Error("Unsupported file type. Upload a PDF, Word, text or image file.");
  const base = file.name.replace(/\.[^.]*$/, "").replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^[._]+/, "").slice(0, 100) || "contract";
  return { safeName: `${base}.${ext}`, contentType };
}
