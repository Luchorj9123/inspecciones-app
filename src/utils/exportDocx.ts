import { Document, Packer, Paragraph, HeadingLevel, Table, TableRow, TableCell, WidthType, TextRun } from 'docx';
import { saveAs } from 'file-saver';
import type { Inspeccion } from '../types';

function celda(texto: string, bold = false) {
  return new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: texto, bold })] })] });
}

export async function exportarInspeccionAWord(insp: Inspeccion) {
  const children: (Paragraph | Table)[] = [
    new Paragraph({ text: 'RECIBE SEGURO', heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: 'Informe de Inspección de Inmueble en Recepción', heading: HeadingLevel.HEADING_3 }),
    new Paragraph({ text: `Código: ${insp.codigoInterno}    Fecha: ${insp.fechaInspeccion}` }),
    new Paragraph({ text: '' }),
    new Paragraph({ text: 'Datos generales', heading: HeadingLevel.HEADING_2 }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        ['Ciudad', insp.ubicacion.ciudad],
        ['Constructora', insp.ubicacion.constructora],
        ['Proyecto', insp.ubicacion.proyecto],
        ['Dirección', insp.ubicacion.direccion],
        ['Cliente', insp.cliente.nombre],
        ['Identificación', insp.cliente.identificacion],
        ['Inspector principal', insp.inspectorPrincipalNombre],
      ].map(([a, b]) => new TableRow({ children: [celda(a, true), celda(b || '—')] })),
    }),
    new Paragraph({ text: '' }),
  ];

  for (const espacio of insp.espacios) {
    if (!espacio.aplica) continue;
    children.push(new Paragraph({ text: espacio.nombre, heading: HeadingLevel.HEADING_2 }));
    const rows = [
      new TableRow({
        children: [celda('Ítem', true), celda('Inspeccionado', true), celda('Hallazgo', true), celda('Observación', true)],
      }),
      ...espacio.items.map(
        (it) =>
          new TableRow({
            children: [
              celda(it.descripcion),
              celda(it.inspeccionado ?? '—'),
              celda(it.hallazgo ?? '—'),
              celda(it.observacion || '—'),
            ],
          })
      ),
    ];
    children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows }));
    children.push(new Paragraph({ text: '' }));
  }

  if (insp.observacionesAdicionales) {
    children.push(new Paragraph({ text: 'Observaciones adicionales', heading: HeadingLevel.HEADING_2 }));
    children.push(new Paragraph({ text: insp.observacionesAdicionales }));
  }

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${insp.codigoInterno}.docx`);
}
