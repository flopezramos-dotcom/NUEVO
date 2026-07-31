'use client';

import { useState, useRef } from 'react';

interface DespachoData {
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

const emptyData: DespachoData = {
  numero_despacho: '',
  fecha_entrada: '',
  codigo_sigob: '',
  proceso: '',
  tipo_proceso: '',
  juzgado: '',
  radicado: '',
  demandante: '',
  demandado: '',
  direccion_inmueble: '',
  observaciones: '',
};

type Step = 'input' | 'review' | 'success';
type InputMode = 'text' | 'file';

const TIPOS_PROCESO = ['SECUESTRO', 'ENTREGA', 'RESTITUCION', 'EMBARGO', 'OTRO'];

const SPREADSHEET_URL =
  'https://docs.google.com/spreadsheets/d/1f2MtJh7E1Wly9O6Ah9S5NGBImRsOf_qT/edit?gid=511727725#gid=511727725';

export default function Home() {
  const [step, setStep] = useState<Step>('input');
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [documentText, setDocumentText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<DespachoData>({ ...emptyData });
  const [error, setError] = useState('');
  const [savedRowNumber, setSavedRowNumber] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExtract = async () => {
    setError('');
    setExtracting(true);
    try {
      const formData = new FormData();
      if (inputMode === 'file' && file) {
        formData.append('file', file);
      } else {
        formData.append('text', documentText);
      }

      const res = await fetch('/api/extract', { method: 'POST', body: formData });
      const json = await res.json();

      if (!res.ok) throw new Error(json.error ?? 'Error al extraer');

      setData(json.data);
      setStep('review');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setExtracting(false);
    }
  };

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      const res = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data }),
      });
      const json = await res.json();

      if (!res.ok) throw new Error(json.error ?? 'Error al guardar');

      setSavedRowNumber(json.rowNumber);
      setStep('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setStep('input');
    setDocumentText('');
    setFile(null);
    setData({ ...emptyData });
    setError('');
    setSavedRowNumber(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const updateField = (key: keyof DespachoData, value: string) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-blue-900 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-5">
          <div className="flex items-center gap-3">
            <div className="bg-blue-700 rounded-lg p-2">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Asistente de Despachos Comisorios</h1>
              <p className="text-blue-200 text-sm">Comisaría de Familia · Cartagena de Indias</p>
            </div>
          </div>
        </div>
      </header>

      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-sm">
            <StepDot active={step === 'input'} done={step !== 'input'} label="1. Documento" />
            <div className="flex-1 h-px bg-slate-200" />
            <StepDot active={step === 'review'} done={step === 'success'} label="2. Revisión" />
            <div className="flex-1 h-px bg-slate-200" />
            <StepDot active={step === 'success'} done={false} label="3. Guardado" />
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 flex gap-2">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {step === 'input' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Cargar Despacho Comisorio</h2>

            <div className="flex gap-2 mb-5">
              <button
                onClick={() => setInputMode('text')}
                className={`flex-1 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                  inputMode === 'text'
                    ? 'bg-blue-900 border-blue-900 text-white'
                    : 'bg-white border-slate-300 text-slate-600 hover:border-blue-400'
                }`}
              >
                Pegar Texto
              </button>
              <button
                onClick={() => setInputMode('file')}
                className={`flex-1 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                  inputMode === 'file'
                    ? 'bg-blue-900 border-blue-900 text-white'
                    : 'bg-white border-slate-300 text-slate-600 hover:border-blue-400'
                }`}
              >
                Subir Archivo (PDF / DOCX)
              </button>
            </div>

            {inputMode === 'text' ? (
              <textarea
                value={documentText}
                onChange={(e) => setDocumentText(e.target.value)}
                placeholder="Pegue aquí el contenido del despacho comisorio..."
                className="w-full h-72 px-4 py-3 border border-slate-300 rounded-lg text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono"
              />
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 rounded-lg p-10 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
              >
                <svg className="w-10 h-10 mx-auto text-slate-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                {file ? (
                  <p className="text-blue-700 font-medium">{file.name}</p>
                ) : (
                  <>
                    <p className="text-slate-600 font-medium">Haga clic para seleccionar el archivo</p>
                    <p className="text-slate-400 text-sm mt-1">PDF o DOCX hasta 10 MB</p>
                  </>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                onClick={handleExtract}
                disabled={extracting || (inputMode === 'text' ? !documentText.trim() : !file)}
                className="inline-flex items-center gap-2 bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium px-6 py-2.5 rounded-lg transition-colors"
              >
                {extracting ? (
                  <><Spinner /> Extrayendo información...</>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    Extraer Información con IA
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {step === 'review' && (
          <div className="space-y-6">
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
              <strong>Revise la información extraída</strong> — puede corregir cualquier campo antes de guardar.
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-5">Información del Despacho</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="N° Despacho Comisorio" required
                  value={data.numero_despacho}
                  onChange={(v) => updateField('numero_despacho', v)} />

                <FormField label="Fecha de Entrada" required
                  value={data.fecha_entrada}
                  onChange={(v) => updateField('fecha_entrada', v)}
                  placeholder="DD/MM/YYYY" />

                <FormField label="Código SIGOB"
                  value={data.codigo_sigob}
                  onChange={(v) => updateField('codigo_sigob', v)} />

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                    Tipo de Diligencia
                  </label>
                  <select
                    value={data.tipo_proceso}
                    onChange={(e) => updateField('tipo_proceso', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">— Seleccione —</option>
                    {TIPOS_PROCESO.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <FormField label="Proceso" required
                value={data.proceso}
                onChange={(v) => updateField('proceso', v)}
                className="mt-4" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <FormField label="Radicado" required
                  value={data.radicado}
                  onChange={(v) => updateField('radicado', v)}
                  placeholder="13001-XX-XX-XXX-XXXX-XXXXX-XX" />

                <FormField label="Juzgado" required
                  value={data.juzgado}
                  onChange={(v) => updateField('juzgado', v)} />

                <FormField label="Demandante" required
                  value={data.demandante}
                  onChange={(v) => updateField('demandante', v)} />

                <FormField label="Demandado" required
                  value={data.demandado}
                  onChange={(v) => updateField('demandado', v)} />
              </div>

              <FormField label="Dirección Inmueble"
                value={data.direccion_inmueble}
                onChange={(v) => updateField('direccion_inmueble', v)}
                className="mt-4" />

              <FormField label="Observaciones"
                value={data.observaciones}
                onChange={(v) => updateField('observaciones', v)}
                className="mt-4"
                multiline />
            </div>

            <div className="flex gap-3 justify-between">
              <button
                onClick={() => { setStep('input'); setError(''); }}
                className="px-5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors"
              >
                ← Volver
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 bg-green-700 hover:bg-green-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium px-6 py-2.5 rounded-lg transition-colors"
              >
                {saving ? (
                  <><Spinner /> Guardando...</>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Guardar en Hoja de Cálculo
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-10 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Despacho Registrado</h2>
            <p className="text-slate-500 mb-1">
              El despacho <strong className="text-slate-700">{data.numero_despacho}</strong> fue guardado correctamente.
            </p>
            {savedRowNumber !== null && (
              <p className="text-slate-400 text-sm mb-6">Fila #{savedRowNumber} en la hoja de cálculo</p>
            )}

            <div className="bg-slate-50 rounded-lg p-4 text-left text-sm text-slate-600 mb-6 space-y-1">
              <div><span className="font-medium">Proceso:</span> {data.proceso} ({data.tipo_proceso})</div>
              <div><span className="font-medium">Juzgado:</span> {data.juzgado}</div>
              <div><span className="font-medium">Radicado:</span> {data.radicado}</div>
              <div><span className="font-medium">Demandante:</span> {data.demandante}</div>
              <div><span className="font-medium">Demandado:</span> {data.demandado}</div>
              {data.direccion_inmueble && (
                <div><span className="font-medium">Dirección:</span> {data.direccion_inmueble}</div>
              )}
              <div><span className="font-medium">Estado:</span> <span className="text-amber-600 font-semibold">PENDIENTE</span></div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={SPREADSHEET_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-blue-300 text-blue-700 hover:bg-blue-50 font-medium px-5 py-2.5 rounded-lg transition-colors text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Ver Hoja de Cálculo
              </a>
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white font-medium px-5 py-2.5 rounded-lg transition-colors text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Registrar Nuevo Despacho
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-12 text-center text-slate-400 text-xs pb-6">
        Asistente de Despachos Comisorios · Cartagena de Indias
      </footer>
    </div>
  );
}

function StepDot({ active, done, label }: { active: boolean; done: boolean; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
        done ? 'bg-green-500 text-white' : active ? 'bg-blue-900 text-white' : 'bg-slate-200 text-slate-400'
      }`}>
        {done ? '✓' : ''}
      </div>
      <span className={`text-xs font-medium ${active ? 'text-blue-900' : done ? 'text-green-600' : 'text-slate-400'}`}>
        {label}
      </span>
    </div>
  );
}

function FormField({
  label, value, onChange, placeholder, required, className = '', multiline = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
  multiline?: boolean;
}) {
  const base = 'w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent';
  return (
    <div className={className}>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} className={`${base} resize-none`} />
      ) : (
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={base} />
      )}
    </div>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}
