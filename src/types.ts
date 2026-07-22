// ===== Modelo de datos de la aplicación =====

export type Rol = 'admin' | 'inspector';

export interface Usuario {
  uid: string;
  nombre: string;
  correo: string;
  rol: Rol;
  activo: boolean;
}

export type TipoInmueble = 'Apartamento' | 'Casa' | 'Oficina' | 'Local';

export type PlantillaId = 'ACABADOS_MENOS_50' | 'ACABADOS_MAS_50' | 'VIS_OBRA_GRIS';

export const PLANTILLAS_LABEL: Record<PlantillaId, string> = {
  ACABADOS_MENOS_50: 'FI-01 · Acabados (menos de 50 m²)',
  ACABADOS_MAS_50: 'FI-02 · Acabados (más de 50 m²)',
  VIS_OBRA_GRIS: 'FI-03 · VIS - Obra Gris',
};

export interface Cliente {
  nombre: string;
  identificacion: string;
  correo: string;
  telefono: string;
}

export interface PersonaEntrega {
  nombre: string;
  identificacion: string;
  cargo: string; // ej. Gerente de Postventa
}

export interface Ubicacion {
  ciudad: string;
  constructora: string;
  proyecto: string;
  direccion: string;
  torre: string;
  aptoCasaOfic: string;
  garaje: string;
  deposito: string;
}

export interface ItemChecklist {
  id: string;
  descripcion: string;
  inspeccionado: 'Si' | 'No' | null;
  hallazgo: 'Si' | 'No' | null;
  observacion: string;
  fotos: FotoRef[];
}

export interface EspacioChecklist {
  id: string;
  nombre: string;
  aplica: boolean;
  items: ItemChecklist[];
}

export interface FotoRef {
  id: string;
  // La foto (comprimida) se guarda como texto base64 directamente en Firestore,
  // en una subcolección de la inspección. No requiere Firebase Storage (plan pago).
  dataUrl: string;
  nombreArchivo: string;
}

export type EstadoInspeccion = 'borrador' | 'en_progreso' | 'finalizada' | 'sincronizada';

export interface Inspeccion {
  id: string; // = codigoInterno
  codigoInterno: string; // ej. RS-20260721-CONS-ABC-APT
  plantillaId: PlantillaId;
  tipoInmueble: TipoInmueble;
  fechaInspeccion: string; // ISO date
  ubicacion: Ubicacion;
  cliente: Cliente;
  personaEntrega: PersonaEntrega;
  inspectorPrincipalUid: string;
  inspectorPrincipalNombre: string;
  inspectoresApoyo: string[]; // nombres de otros empleados que asistieron
  espacios: EspacioChecklist[];
  observacionesAdicionales: string;
  firmaInspectorDataUrl?: string;
  firmaClienteDataUrl?: string;
  estado: EstadoInspeccion;
  creadoPor: string;
  creadoEn: string; // ISO
  actualizadoEn: string; // ISO
  pendienteSync: boolean;
}
