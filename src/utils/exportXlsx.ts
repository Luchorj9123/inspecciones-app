import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import type { Inspeccion } from '../types';

export async function exportarInspeccionAExcel(insp: Inspeccion) {
  const wb = new ExcelJS.Workbook();
  const info = wb.addWorksheet('Datos Generales');
  info.columns = [{ width: 28 }, { width: 50 }];
  const filas: [string, string][] = [
    ['Código interno', insp.codigoInterno],
    ['Fecha inspección', insp.fechaInspeccion],
    ['Ciudad', insp.ubicacion.ciudad],
    ['Constructora', insp.ubicacion.constructora],
    ['Proyecto', insp.ubicacion.proyecto],
    ['Dirección', insp.ubicacion.direccion],
    ['Torre', insp.ubicacion.torre],
    ['Apto/Casa/Ofic.', insp.ubicacion.aptoCasaOfic],
    ['Garaje', insp.ubicacion.garaje],
    ['Depósito', insp.ubicacion.deposito],
    ['Cliente', insp.cliente.nombre],
    ['Identificación cliente', insp.cliente.identificacion],
    ['Correo cliente', insp.cliente.correo],
    ['Teléfono cliente', insp.cliente.telefono],
    ['Entrega', `${insp.personaEntrega.nombre} (${insp.personaEntrega.cargo})`],
    ['Inspector principal', insp.inspectorPrincipalNombre],
    ['Inspectores de apoyo', insp.inspectoresApoyo.join(', ')],
  ];
  filas.forEach(([a, b]) => info.addRow([a, b]));

  const hoja = wb.addWorksheet('Checklist');
  hoja.columns = [
    { header: 'Espacio', key: 'espacio', width: 22 },
    { header: 'Ítem', key: 'item', width: 40 },
    { header: 'Inspeccionado', key: 'insp', width: 14 },
    { header: 'Hallazgo', key: 'hall', width: 12 },
    { header: 'Observación', key: 'obs', width: 45 },
  ];
  hoja.getRow(1).font = { bold: true };
  for (const espacio of insp.espacios) {
    if (!espacio.aplica) continue;
    for (const item of espacio.items) {
      hoja.addRow({
        espacio: espacio.nombre,
        item: item.descripcion,
        insp: item.inspeccionado ?? '',
        hall: item.hallazgo ?? '',
        obs: item.observacion,
      });
    }
  }

  const buffer = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), `${insp.codigoInterno}.xlsx`);
}
