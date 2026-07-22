import raw from './templates_raw.json';
import type { PlantillaId, EspacioChecklist } from '../types';

// Plantillas reales extraídas del formato en Excel de Recibe Seguro.
// Cada plantilla define los espacios y los ítems a verificar en cada uno.
export const TEMPLATES: Record<PlantillaId, { nombre: string; espacios: { id: string; nombre: string; items: { id: string; descripcion: string }[] }[] }> = {
  ACABADOS_MENOS_50: { nombre: 'FI-01 · Acabados (menos de 50 m²)', espacios: (raw as any).ACABADOS_MENOS_50 },
  ACABADOS_MAS_50: { nombre: 'FI-02 · Acabados (más de 50 m²)', espacios: (raw as any).ACABADOS_MAS_50 },
  VIS_OBRA_GRIS: { nombre: 'FI-03 · VIS - Obra Gris', espacios: (raw as any).VIS_OBRA_GRIS },
};

// Construye la estructura editable (con inspeccionado/hallazgo/observacion vacíos)
// para iniciar una nueva inspección a partir de una plantilla.
export function crearEspaciosDesdeTemplate(plantillaId: PlantillaId): EspacioChecklist[] {
  const plantilla = TEMPLATES[plantillaId];
  return plantilla.espacios.map((esp) => ({
    id: esp.id,
    nombre: esp.nombre,
    aplica: true,
    items: esp.items.map((it) => ({
      id: it.id,
      descripcion: it.descripcion,
      inspeccionado: null,
      hallazgo: null,
      observacion: '',
      fotos: [],
    })),
  }));
}
