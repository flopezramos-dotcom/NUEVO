import { NextRequest, NextResponse } from 'next/server';
import { appendDespacho } from '@/lib/sheets';
import type { DespachoData } from '@/lib/claude';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = body.data as DespachoData;

    if (!data) {
      return NextResponse.json({ error: 'No se proporcionaron datos' }, { status: 400 });
    }

    const result = await appendDespacho(data);
    return NextResponse.json({ success: true, rowNumber: result.rowNumber });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error desconocido';
    return NextResponse.json({ error: `Error al guardar en hoja de cálculo: ${message}` }, { status: 500 });
  }
}
