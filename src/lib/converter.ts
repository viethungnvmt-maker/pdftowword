import * as pdfjsLib from 'pdfjs-dist';
import { createWorker } from 'tesseract.js';
import { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun
} from 'docx';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export interface ConversionOptions {
  ocrLanguage: string;
  aiFormulaFix: boolean;
  keepImages: boolean;
  apiKey?: string;
}

export const convertPdfToWord = async (
  file: File, 
  options: ConversionOptions,
  onProgress: (progress: number) => void
): Promise<Blob> => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const numPages = pdf.numPages;
  
  const docSections: any[] = [];
  const genAI = options.apiKey ? new GoogleGenerativeAI(options.apiKey) : null;
  const model = genAI ? genAI.getGenerativeModel({ model: "gemini-1.5-flash" }) : null;

  for (let i = 1; i <= numPages; i++) {
    onProgress((i / numPages) * 100);
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const viewport = page.getViewport({ scale: 2.0 });
    
    // Extract text items
    let pageText = textContent.items
      .map((item: any) => item.str)
      .join(' ');

    // AI Formula Fix (if enabled)
    if (options.aiFormulaFix && model && pageText.trim()) {
      try {
        const prompt = `Identify and correct any mathematical formulas in the following text. Preserve the original text structure but format formulas in LaTeX where appropriate. Do not add any preamble or explanation. Text: ${pageText}`;
        const result = await model.generateContent(prompt);
        pageText = result.response.text();
      } catch (err) {
        console.error("AI Formula Fix failed:", err);
      }
    }

    // Basic Paragraph creation
    const paragraphs = pageText.split('\n').map(line => (
      new Paragraph({
        children: [new TextRun(line)],
        spacing: { after: 200 }
      })
    ));

    // OCR logic (Simplified for now - Tesseract context)
    // In a real app, we would render the page to a canvas and pass to Tesseract
    if (pageText.trim().length === 0) {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (context) {
        await page.render({ canvasContext: context, viewport: viewport, canvas: canvas }).promise;
        const worker = await createWorker(options.ocrLanguage);
        const { data: { text } } = await worker.recognize(canvas);
        await worker.terminate();
        
        paragraphs.push(new Paragraph({
          children: [new TextRun(text)],
          spacing: { after: 200 }
        }));
      }
    }

    docSections.push({
      properties: {},
      children: paragraphs,
    });
  }

  const doc = new Document({
    sections: docSections
  });

  return await Packer.toBlob(doc);
};
