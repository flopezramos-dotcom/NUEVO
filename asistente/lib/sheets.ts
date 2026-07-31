import { google } from 'googleapis';
import type { DespachoData } from './claude';

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID ?? '1f2MtJh7E1Wly9O6Ah9S5NGBImRsOf_qT';
const SHEET_NAME = process.env.GOOGLE_SHEET_NAME ?? 'Hoja1';

function getAuthClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;
  if (!email || !rawKey) {
    throw new Error('Credenciales de Google no configuradas (GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY)');
  }
  const privateKey = rawKey.replace(/\\n/g, '\n');
  return new google.auth.GoogleAuth({
    credentials: { client_email: email, private_key: privateKey },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

export async function appendDespacho(data: DespachoData): Promise<{ rowNumber: number }> {
  const auth = getAuthClient();
  const sheets = google.sheets({ version: 'v4', auth });

  // Get current row count to determine next sequential number
  const countResponse = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!A:A`,
  });
  const rows = countResponse.data.values ?? [];
  // Row 1 is header; data rows start at row 2 with number 1
  // rows.length includes the header, so next sequential number = rows.length
  const nextNumber = rows.length;

  const rowData = [
    nextNumber,              // A: número secuencial
    data.codigo_sigob,       // B: CODIGO DE ENTRADA SIGOB
    data.fecha_entrada,      // C: FECHA DE ENTRADA
    data.proceso,            // D: PROCESO
    data.tipo_proceso,       // E: tipo proceso
    data.juzgado,            // F: JUZGADO
    data.radicado,           // G: RADICADO
    data.demandante,         // H: DEMANDANTE
    data.demandado,          // I: DEMANDADO
    data.numero_despacho,    // J: DESPACHO COMISORIO
    data.direccion_inmueble, // K: DIRECCION INMUEBLE
    '',                      // L: FECHA ASIGNACION (vacía)
    'PENDIENTE',             // M: ESTADO
    '',                      // N: AUTO
    '',                      // O: FECHA ULTIMA ACTUACION
    '',                      // P: (columna vacía)
    '',                      // Q: FECHA DE ENVIO A JUZGADO
    data.observaciones,      // R: OBSERVACION
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!A:R`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [rowData] },
  });

  return { rowNumber: nextNumber };
}
