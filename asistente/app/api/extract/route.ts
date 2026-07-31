import { NextRequest, NextResponse } from 'next/server';
import { extractDespachoFields } from '@/lib/claude';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') ?? '';

    let documentText = '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const textField = formData.get('text');
      const fileField = formData.get('file') as File | null;

      if (textField && typeof textField === 'string') {
        documentText = textField;
      } else if (fileField) {
        const buffer = Buffer.from(await fileField.arrayBuffer());
        const mimeType = fileField.type;

        if (mimeType === 'application/pdf') {
          const pdfParseModule = await import('pdf-parse');
          const pdfParse = (pdfParseModule as unknown as { default: (buf: Buffer) => Promise<{ text: string }> }).default ?? pdfParseModule;
          const pdfData = await (pdfParse as (buf: Buffer) => Promise<{ text: string }>)(buffer);
          documentText = pdfData.text;
        } else if (
          mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          mimeType === 'application/msword'
        ) {
          const mammoth = await import('mammoth');
          const result = await mammoth.extractRawText({ buffer });
          documentText = result.value;
        } else {
          documentText = buffer.toString('utf-8');
        }
      }
    } else {
      const body = await request.json();
      documentText = body.text ?? '';
    }

    if (!documentText.trim()) {
      return NextResponse.json({ error: 'No se proporcionó texto del documento' }, { status: 400 });
    }

    const data = await extractDespachoFields(documentText);
    return NextResponse.json({ data });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error desconocido';
    return NextResponse.json({ error: `Error al extraer información: ${message}` }, { status: 500 });
  }
}
