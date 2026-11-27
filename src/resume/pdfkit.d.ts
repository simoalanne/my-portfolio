// pdfkit 0.21 APIs that @types/pdfkit (0.17) doesn't declare yet. Its "pdfkit"
// module exports a value of this interface, so named imports read from it.
declare namespace PDFKit {
  interface PDFDocument {
    registerStdFonts(...fonts: object[]): void;
  }
}

declare module "pdfkit/standard-fonts/*" {
  const font: object;
  export default font;
}
