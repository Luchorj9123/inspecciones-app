// Genera el código interno de codificación de cada inspección:
// RS-YYYYMMDD-<CONSTRUCTORA>-<PROYECTO>-<TIPO>-<consecutivo>
// Ej: RS-20260721-BOLIVAR-ALTOSDELPARQUE-APT-014

function normalizar(texto: string, maxLen = 8): string {
  return texto
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // quita tildes
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .slice(0, maxLen) || 'NA';
}

const TIPO_ABBR: Record<string, string> = {
  Apartamento: 'APT',
  Casa: 'CASA',
  Oficina: 'OFC',
  Local: 'LOC',
};

export function generarCodigoInterno(params: {
  fechaISO: string;
  constructora: string;
  proyecto: string;
  tipoInmueble: string;
  consecutivo: number;
}): string {
  const fecha = params.fechaISO.replace(/-/g, '').slice(0, 8);
  const cons = normalizar(params.constructora, 8);
  const proy = normalizar(params.proyecto, 10);
  const tipo = TIPO_ABBR[params.tipoInmueble] ?? normalizar(params.tipoInmueble, 4);
  const seq = String(params.consecutivo).padStart(3, '0');
  return `RS-${fecha}-${cons}-${proy}-${tipo}-${seq}`;
}
