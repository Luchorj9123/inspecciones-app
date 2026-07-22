import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { saveAs } from 'file-saver';
import { obtenerInspeccion } from '../utils/inspeccionesRepo';
import { generarPDFInspeccion } from '../utils/pdfReport';
import { exportarInspeccionAWord } from '../utils/exportDocx';
import { exportarInspeccionAExcel } from '../utils/exportXlsx';
import { PLANTILLAS_LABEL } from '../types';
import type { Inspeccion } from '../types';

export function InspectionDetail() {
  const { id } = useParams<{ id: string }>();
  const [insp, setInsp] = useState<Inspeccion | null>(null);
  const [generando, setGenerando] = useState<'' | 'pdf' | 'docx' | 'xlsx'>('');

  useEffect(() => {
    if (id) obtenerInspeccion(id).then(setInsp);
  }, [id]);

  if (!insp) return <div className="p-8 text-center text-gray-500">Cargando…</div>;

  const totalItems = insp.espacios.reduce((acc, e) => acc + (e.aplica ? e.items.length : 0), 0);
  const totalHallazgos = insp.espacios.reduce(
    (acc, e) => acc + (e.aplica ? e.items.filter((i) => i.hallazgo === 'Si').length : 0),
    0
  );

  const descargarPDF = async () => {
    setGenerando('pdf');
    try {
      const blob = await generarPDFInspeccion(insp);
      saveAs(blob, `${insp.codigoInterno}.pdf`);
    } finally {
      setGenerando('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <Link to="/" className="text-xs text-gray-500">
        ← Volver
      </Link>
      <h1 className="text-lg font-bold text-brand-500 mt-1">{insp.codigoInterno}</h1>
      <p className="text-sm text-gray-500 mb-4">
        {PLANTILLAS_LABEL[insp.plantillaId]} · Estado: {insp.estado}
      </p>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white border rounded-lg p-3 text-center">
          <p className="text-2xl font-bold">{totalItems}</p>
          <p className="text-xs text-gray-500">Ítems verificados</p>
        </div>
        <div className="bg-white border rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-red-600">{totalHallazgos}</p>
          <p className="text-xs text-gray-500">Hallazgos</p>
        </div>
      </div>

      <div className="bg-white border rounded-lg p-4 mb-4 text-sm space-y-1">
        <p><b>Cliente:</b> {insp.cliente.nombre}</p>
        <p><b>Constructora:</b> {insp.ubicacion.constructora}</p>
        <p><b>Proyecto:</b> {insp.ubicacion.proyecto} — {insp.ubicacion.direccion}</p>
        <p><b>Inspector:</b> {insp.inspectorPrincipalNombre}</p>
      </div>

      <div className="space-y-2">
        <Link to={`/inspeccion/${insp.id}/editar`} className="block text-center bg-brand-500 text-white rounded-lg py-3 font-medium">
          Continuar / editar checklist
        </Link>
        <button
          onClick={descargarPDF}
          disabled={generando === 'pdf'}
          className="block w-full text-center bg-gray-800 text-white rounded-lg py-3 font-medium"
        >
          {generando === 'pdf' ? 'Generando PDF…' : 'Descargar informe en PDF'}
        </button>
        <button
          onClick={async () => {
            setGenerando('docx');
            await exportarInspeccionAWord(insp);
            setGenerando('');
          }}
          disabled={generando === 'docx'}
          className="block w-full text-center bg-white border rounded-lg py-3 font-medium"
        >
          {generando === 'docx' ? 'Generando Word…' : 'Exportar a Word (editable)'}
        </button>
        <button
          onClick={async () => {
            setGenerando('xlsx');
            await exportarInspeccionAExcel(insp);
            setGenerando('');
          }}
          disabled={generando === 'xlsx'}
          className="block w-full text-center bg-white border rounded-lg py-3 font-medium"
        >
          {generando === 'xlsx' ? 'Generando Excel…' : 'Exportar a Excel (editable)'}
        </button>
      </div>
    </div>
  );
}
