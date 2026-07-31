import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface DespachoData {
  numero_despacho: string;
  fecha_entrada: string;
  codigo_sigob: string;
  proceso: string;
  tipo_proceso: string;
  juzgado: string;
  radicado: string;
  demandante: string;
  demandado: string;
  direccion_inmueble: string;
  observaciones: string;
}

export async function extractDespachoFields(documentText: string): Promise<DespachoData> {
  const prompt = `Eres un asistente especializado en el análisis de documentos judiciales colombianos, particularmente despachos comisorios.

Un despacho comisorio es un documento mediante el cual un juzgado delega una diligencia judicial (secuestro, entrega de bien, restitución, embargo) a otra autoridad o comisionado.

Analiza el siguiente documento y extrae la información en formato JSON. Sé preciso y extrae exactamente los valores que aparecen en el texto.

Campos a extraer:
- "numero_despacho": Número del despacho comisorio (ej: "N° 018", "N° GL006-01/08/2024", "N° 280")
- "fecha_entrada": Fecha de expedición o entrada del despacho (formato DD/MM/YYYY)
- "proceso": Nombre completo del tipo de proceso judicial (ej: "EJECUTIVO HIPOTECARIO", "RESTITUCION INMUEBLE ARRENDADO", "ENTREGA DE LA COSA DEL TRADENTE AL ADQUIRIENTE")
- "tipo_proceso": Tipo específico de diligencia (ej: "SECUESTRO", "ENTREGA", "RESTITUCION", "EMBARGO")
- "juzgado": Nombre completo del juzgado comitente (ej: "JUZGADO OCTAVO CIVIL DEL CIRCUITO DE CARTAGENA")
- "radicado": Número de radicado del proceso (ej: "13001-31-03-008-2023-00092-00")
- "demandante": Nombre completo del demandante o parte actora
- "demandado": Nombre completo del demandado o parte pasiva
- "direccion_inmueble": Dirección completa del inmueble objeto de la diligencia
- "codigo_sigob": Código de entrada SIGOB si aparece en el documento (dejar vacío "" si no está)
- "observaciones": Cualquier observación relevante adicional

Responde ÚNICAMENTE con el JSON, sin texto adicional, sin markdown, sin bloques de código.

DOCUMENTO A ANALIZAR:
${documentText}`;

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });

  const responseText = message.content[0].type === 'text' ? message.content[0].text : '';

  const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const parsed = JSON.parse(cleaned) as DespachoData;

  return {
    numero_despacho: parsed.numero_despacho ?? '',
    fecha_entrada: parsed.fecha_entrada ?? '',
    codigo_sigob: parsed.codigo_sigob ?? '',
    proceso: parsed.proceso ?? '',
    tipo_proceso: parsed.tipo_proceso ?? '',
    juzgado: parsed.juzgado ?? '',
    radicado: parsed.radicado ?? '',
    demandante: parsed.demandante ?? '',
    demandado: parsed.demandado ?? '',
    direccion_inmueble: parsed.direccion_inmueble ?? '',
    observaciones: parsed.observaciones ?? '',
  };
}
