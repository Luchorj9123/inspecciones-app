import jsPDF from 'jspdf';
import type { Inspeccion } from '../types';
import { obtenerFoto } from './fotosRepo';

const MARGIN = 14;
const PAGE_W = 210; // A4 mm
const PAGE_H = 297;

function addHeader(doc: jsPDF, insp: Inspeccion) {
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('RECIBE SEGURO', MARGIN, 16);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Informe de Inspección de Inmueble en Recepción', MARGIN, 22);
  doc.text(`Código: ${insp.codigoInterno}`, PAGE_W - MARGIN, 16, { align: 'right' });
  doc.text(`Fecha: ${insp.fechaInspeccion}`, PAGE_W - MARGIN, 22, { align: 'right' });
  doc.setLineWidth(0.3);
  doc.line(MARGIN, 25, PAGE_W - MARGIN, 25);
}

function addFooter(doc: jsPDF, page: number) {
  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.text(`Página ${page}`, PAGE_W - MARGIN, PAGE_H - 8, { align: 'right' });
  doc.setTextColor(0);
}

export async function generarPDFInspeccion(insp: Inspeccion): Promise<Blob> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let page = 1;
  addHeader(doc, insp);
  let y = 32;

  const checkSpace = (needed: number) => {
    if (y + needed > PAGE_H - 15) {
      addFooter(doc, page);
      doc.addPage();
      page += 1;
      addHeader(doc, insp);
      y = 32;
    }
  };

  // ---- Datos generales ----
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Datos del inmueble y del cliente', MARGIN, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  const datos: [string, string][] = [
    ['Ciudad', insp.ubicacion.ciudad],
    ['Constructora', insp.ubicacion.constructora],
    ['Proyecto', insp.ubicacion.proyecto],
    ['Dirección', insp.ubicacion.direccion],
    ['Torre', insp.ubicacion.torre],
    ['Apto/Casa/Ofic.', insp.ubicacion.aptoCasaOfic],
    ['Garaje', insp.ubicacion.garaje],
    ['Depósito', insp.ubicacion.deposito],
    ['Tipo de inmueble', insp.tipoInmueble],
    ['Cliente', insp.cliente.nombre],
    ['Identificación cliente', insp.cliente.identificacion],
    ['Correo', insp.cliente.correo],
    ['Teléfono', insp.cliente.telefono],
    ['Entrega', `${insp.personaEntrega.nombre} (${insp.personaEntrega.cargo})`],
    ['Inspector principal', insp.inspectorPrincipalNombre],
    ['Inspectores de apoyo', insp.inspectoresApoyo.join(', ') || '—'],
  ];

  for (const [label, value] of datos) {
    checkSpace(6);
    doc.setFont('helvetica', 'bold');
    doc.text(`${label}:`, MARGIN, y);
    doc.setFont('helvetica', 'normal');
    doc.text(String(value || '—'), MARGIN + 45, y, { maxWidth: PAGE_W - MARGIN * 2 - 45 });
    y += 6;
  }

  y += 4;

  // ---- Checklist por espacio ----
  for (const espacio of insp.espacios) {
    if (!espacio.aplica) continue;
    checkSpace(12);
    doc.setFillColor(15, 23, 42);
    doc.rect(MARGIN, y, PAGE_W - MARGIN * 2, 7, 'F');
    doc.setTextColor(255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(espacio.nombre, MARGIN + 2, y + 5);
    doc.setTextColor(0);
    y += 10;

    for (const item of espacio.items) {
      checkSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(`• ${item.descripcion}`, MARGIN, y, { maxWidth: PAGE_W - MARGIN * 2 });
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      const insp2 = item.inspeccionado ?? '—';
      const hall = item.hallazgo ?? '—';
      doc.text(`Inspeccionado: ${insp2}   |   Hallazgo: ${hall}`, MARGIN + 4, y);
      y += 4.5;
      if (item.observacion) {
        const lines = doc.splitTextToSize(`Obs: ${item.observacion}`, PAGE_W - MARGIN * 2 - 4);
        checkSpace(lines.length * 4.2);
        doc.text(lines, MARGIN + 4, y);
        y += lines.length * 4.2;
      }
      // Las fotos se guardan comprimidas en Firestore (no en el documento
      // principal), así que se traen aquí al momento de armar el PDF.
      for (const foto of item.fotos) {
        try {
          const dataUrl = await obtenerFoto(insp.id, foto.id);
          if (dataUrl) {
            checkSpace(45);
            doc.addImage(dataUrl, 'JPEG', MARGIN + 4, y, 50, 38);
            y += 41;
          }
        } catch {
          /* si una foto falla al cargar, se omite y se sigue con el resto */
        }
      }
      y += 2;
    }
    y += 3;
  }

  // ---- Observaciones adicionales ----
  if (insp.observacionesAdicionales) {
    checkSpace(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Observaciones adicionales', MARGIN, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const lines = doc.splitTextToSize(insp.observacionesAdicionales, PAGE_W - MARGIN * 2);
    checkSpace(lines.length * 5);
    doc.text(lines, MARGIN, y);
    y += lines.length * 5 + 6;
  }

  // ---- Firmas ----
  checkSpace(40);
  if (insp.firmaInspectorDataUrl) {
    doc.addImage(insp.firmaInspectorDataUrl, 'PNG', MARGIN, y, 60, 25);
  }
  if (insp.firmaClienteDataUrl) {
    doc.addImage(insp.firmaClienteDataUrl, 'PNG', PAGE_W - MARGIN - 60, y, 60, 25);
  }
  y += 27;
  doc.setFontSize(8);
  doc.text('Firma Inspector', MARGIN, y);
  doc.text('Firma Propietario', PAGE_W - MARGIN - 60, y);

  addFooter(doc, page);
  return doc.output('blob');
}
