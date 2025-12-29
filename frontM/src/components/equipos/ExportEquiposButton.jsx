import * as XLSX from 'xlsx';

const ExportEquiposButton = ({ equipos }) => {
  const handleExport = () => {
    if (!equipos || equipos.length === 0) {
      alert('No hay equipos para exportar');
      return;
    }

    // Preparar los datos para exportar
    const dataToExport = equipos.map((equipo) => ({
      'Serial': equipo.serial,
      'Marca': equipo.marca,
      'Referencia': equipo.referencia,
      'Fecha Compra': new Date(equipo.fechaCompra).toLocaleDateString(),
      'Placa Sena': equipo.placaSena,
      'MAC Wifi': equipo.macWifi || '-',
      'MAC Ethernet': equipo.macEthernet || '-',
      'Tipo Equipo': equipo.tipoEquipo?.nombre || '-',
      'Cuenta Dante': equipo.cuentaDante?.nombre || '-',
      'Sede': equipo.sede?.nombre || '-',
      'Subsede': equipo.subsede?.nombre || '-',
      'Dependencia': equipo.dependencia?.nombre || '-',
      'Ambiente': equipo.ambiente?.nombre || '-',
      'Estado': equipo.estado ? 'Activo' : 'Inactivo'
    }));

    // Crear un nuevo libro de Excel
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Equipos');


    // Generar el archivo Excel
    const fileName = `equipos_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
      <button
        onClick={handleExport}
        className="bg-green-600 text-white font-semibold py-2 px-4 rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-400"
      >
        Exportar a Excel
      </button>
    </div>
  );
};

export default ExportEquiposButton;
