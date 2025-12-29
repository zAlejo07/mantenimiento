
import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import useGetData from '../../hooks/useGetData';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, FormControlLabel, Switch, IconButton, Select, MenuItem } from '@mui/material';
import { styled } from '@mui/material/styles';
  // Estilo para los encabezados
  const StyledTableCell = styled(TableCell)(({ theme }) => ({
    backgroundColor: '#f5f5f5',
    color: '#1565c0',
    fontWeight: 'bold',
    fontSize: '1em',
    borderBottom: '1px solid #e0e0e0',
    textAlign: 'center',
    padding: '8px 4px',
  }));
import ImportButton from '@/components/equipos/ImportButton';
import ExportEquiposButton from '@/components/equipos/ExportEquiposButton';

function ListaEquipos() {
  // Abre el diálogo de edición y carga los valores del equipo seleccionado
  const handleOpenEdit = (equipo) => {
    setEditEquipo(equipo);
    setEditValues({
      ...equipo,
      cuentaDante: equipo.cuentaDante?.documento || '',
      tipoEquipo: equipo.tipoEquipo?.id || '',
      subsede: equipo.subsede?.idSubsede || '',
      ambiente: equipo.ambiente?.idAmbiente || '',
      estado: (equipo.estado === 1 || equipo.estado === '1' || equipo.estado === true) ? 'Activo' : 'Inactivo',
    });
    setOpenEdit(true);
  };

  // Actualiza los valores editados en los inputs
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditValues((prev) => ({ ...prev, [name]: value }));
  };
  // Opciones para selects
  const [cuentadantes, setCuentadantes] = useState([]);
  const [tipoEquipos, setTipoEquipos] = useState([]);
  const [subsedes, setSubsedes] = useState([]);
  const [ambientes, setAmbientes] = useState([]);
  // Cargar opciones al montar el componente
  React.useEffect(() => {
    const token = localStorage.getItem('authToken');
  fetch('http://26.95.85.140:3000/cuentadantes/', {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    })
      .then(res => res.json())
      .then(data => setCuentadantes(Array.isArray(data) ? data : data.cuentadantes || []));
    fetch('http://26.95.85.140:3000/tipoEquipos/', {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    })
      .then(res => res.json())
      .then(data => setTipoEquipos(Array.isArray(data) ? data : data.tipoEquipos || []));
    fetch('http://26.95.85.140:3000/subsedes/', {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    })
      .then(res => res.json())
      .then(data => setSubsedes(Array.isArray(data) ? data : data.subsedes || []));
    fetch('http://26.95.85.140:3000/ambientes/', {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    })
      .then(res => res.json())
      .then(data => setAmbientes(Array.isArray(data) ? data : data.ambientes || []));
  }, []);
  const { data, error, loading } = useGetData(['equipos']);
  const equipos = data?.equipos || [];
  const [filter, setFilter] = useState('');
  const [filterColumn, setFilterColumn] = useState('');
  const [dense, setDense] = useState(false);
  const [editEquipo, setEditEquipo] = useState(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [editValues, setEditValues] = useState({});
  const [localEquipos, setLocalEquipos] = useState([]);
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    setLocalEquipos(equipos);
  }, [equipos]);

  // Guardar cambios en la API y actualizar local
  const handleSaveEdit = async () => {
    setSaving(true);
    try {
      // Enviar solo los ids al backend
      const payload = {
        ...editValues,
        cuentaDante: editValues.cuentaDante || null,
        tipoEquipo: editValues.tipoEquipo ? parseInt(editValues.tipoEquipo) : null,
        subsede: editValues.subsede ? parseInt(editValues.subsede) : null,
        ambiente: editValues.ambiente ? parseInt(editValues.ambiente) : null,
        estado: editValues.estado === 'Activo' ? 1 : 2 // Ajusta según tu sistema
      };
      const token = localStorage.getItem('authToken'); // Usa la clave correcta para el token
      const res = await fetch('http://26.95.85.140:3000/equipos/' + editValues.serial, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Error al guardar');
      // Actualiza la lista local con los objetos completos
      setLocalEquipos((prev) => prev.map(eq => eq.serial === editValues.serial ? {
        ...eq,
        ...editValues,
        cuentaDante: cuentadantes.find(cd => cd.documento === editValues.cuentaDante) || {},
        tipoEquipo: tipoEquipos.find(te => te.id === editValues.tipoEquipo) || {},
        subsede: subsedes.find(s => s.idSubsede === editValues.subsede) || {},
        estado: editValues.estado === 'Activo'
      } : eq));
      setOpenEdit(false);
    } catch (err) {
      alert('No se pudo guardar el equipo');
    }
    setSaving(false);
  };
  const headCells = [
    { id: 'ambiente', label: 'Ambiente' },
    { id: 'serial', label: 'Serial' },
    { id: 'marca', label: 'Marca' },
    { id: 'referencia', label: 'Ref' },
    { id: 'cuentaDante', label: 'Cuenta Dante' },
    { id: 'placaSena', label: 'Placa Sena' },
    { id: 'macWifi', label: 'MAC Wifi' },
    { id: 'macEthernet', label: 'MAC Ethernet' },
    { id: 'tipoEquipo', label: 'Tipo Equipo' },
    { id: 'subsede', label: 'Subsede' },
    { id: 'estado', label: 'Estado' },
    { id: 'acciones', label: 'Acciones' }
  ];

  const filteredEquipos = localEquipos.filter(eq =>
    filterColumn
      ? (
          filterColumn === 'cuentaDante'
            ? (eq.cuentaDante && eq.cuentaDante.nombre && eq.cuentaDante.nombre.toLowerCase().includes(filter.toLowerCase()))
            : filterColumn === 'tipoEquipo'
              ? (eq.tipoEquipo && eq.tipoEquipo.nombre && eq.tipoEquipo.nombre.toLowerCase().includes(filter.toLowerCase()))
              : filterColumn === 'subsede'
                ? (eq.subsede && eq.subsede.nombre && eq.subsede.nombre.toLowerCase().includes(filter.toLowerCase()))
                : filterColumn === 'ambiente'
                  ? (eq.ambiente && eq.ambiente.nombre && eq.ambiente.nombre.toLowerCase().includes(filter.toLowerCase()))
                  : filterColumn === 'serial'
                    ? (eq.serial && eq.serial.toLowerCase().includes(filter.toLowerCase()))
                    : filterColumn === 'placaSena'
                      ? (eq.placaSena && eq.placaSena.toLowerCase().includes(filter.toLowerCase()))
                      : (eq[filterColumn] && typeof eq[filterColumn] === 'string' && eq[filterColumn].toLowerCase().includes(filter.toLowerCase()))
        )
      : (
          (eq.marca && eq.marca.toLowerCase().includes(filter.toLowerCase())) ||
          (eq.serial && eq.serial.toLowerCase().includes(filter.toLowerCase())) ||
          (eq.placaSena && eq.placaSena.toLowerCase().includes(filter.toLowerCase())) ||
          (eq.cuentaDante && eq.cuentaDante.nombre && eq.cuentaDante.nombre.toLowerCase().includes(filter.toLowerCase())) ||
          (eq.tipoEquipo && eq.tipoEquipo.nombre && eq.tipoEquipo.nombre.toLowerCase().includes(filter.toLowerCase())) ||
          (eq.subsede && eq.subsede.nombre && eq.subsede.nombre.toLowerCase().includes(filter.toLowerCase())) ||
          (eq.ambiente && eq.ambiente.nombre && eq.ambiente.nombre.toLowerCase().includes(filter.toLowerCase()))
        )
  );


  return (
    <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
      <div style={{ width: '95%', maxWidth: '1800px' }}>
        <h1 className="text-center my-2 mb-3 text-xl font-semibold">Lista Equipos</h1>
        <div style={{ display: 'flex', gap: 12, marginBottom: 10, marginTop: 32 }}>
          <TextField
            label="Buscar equipo"
            variant="outlined"
            value={filter}
            onChange={e => setFilter(e.target.value)}
            fullWidth
            placeholder="Ej: Marca, cuentadante, referencia, subsede, serial, placaSena"
          />
          <Select
            value={filterColumn}
            onChange={e => setFilterColumn(e.target.value)}
            displayEmpty
            style={{ minWidth: 180 }}
          >
            <MenuItem value=""><em>Todos</em></MenuItem>
            <MenuItem value="marca">Marca</MenuItem>
            <MenuItem value="cuentaDante">Cuenta Dante</MenuItem>
            <MenuItem value="tipoEquipo">Tipo Equipo</MenuItem>
            <MenuItem value="subsede">Subsede</MenuItem>
            <MenuItem value="ambiente">Ambiente</MenuItem>
            <MenuItem value="serial">Serial</MenuItem>
            <MenuItem value="placaSena">Placa Sena</MenuItem>
          </Select>
        </div>
  <Paper>
          <TableContainer style={{ height: '700px', width: '100%', overflowY: 'auto' }}>
            <Table
              aria-labelledby="tableTitle"
              size={dense ? 'small' : 'medium'}
              aria-label="enhanced table"
              stickyHeader
              style={{ tableLayout: 'auto', width: '100%' }}
            >
              <TableHead>
                <TableRow>
                  {headCells.map((headCell) => (
                    <StyledTableCell key={headCell.id}>{headCell.label}</StyledTableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredEquipos.map((row) => (
                  <TableRow key={row.serial}>
                    <TableCell>{row.ambiente?.nombre || '-'}</TableCell>
                    <TableCell>{row.serial}</TableCell>
                    <TableCell>{row.marca}</TableCell>
                    <TableCell>{row.referencia}</TableCell>
                    <TableCell>{row.cuentaDante?.nombre || '-'}</TableCell>
                    <TableCell>{row.placaSena}</TableCell>
                    <TableCell>{row.macWifi || '-'}</TableCell>
                    <TableCell>{row.macEthernet || '-'}</TableCell>
                    <TableCell>{row.tipoEquipo?.nombre || '-'}</TableCell>
                    <TableCell>{row.subsede?.nombre || '-'}</TableCell>
                    <TableCell>{
                      (typeof row.estado === 'object' && row.estado !== null)
                        ? (row.estado.estado === true || row.estado.estado === 1 ? 'Activo' : 'Inactivo')
                        : (row.estado === true || row.estado === 1 || row.estado === '1' ? 'Activo' : 'Inactivo')
                    }</TableCell>
                    <TableCell padding="checkbox">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <button
                          onClick={() => handleOpenEdit(row)}
                          style={{ background: '#1565c0', color: 'white', border: 'none', borderRadius: 4, padding: '4px 10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.95em', marginBottom: 2 }}
                          aria-label="Editar equipo"
                        >
                          Editar
                        </button>
                        <a
                          href={`http://26.95.85.140:5174/hojadevida/${row.serial}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ textDecoration: 'none' }}
                        >
                          <button
                            style={{ background: '#42a5f5', color: 'white', border: 'none', borderRadius: 4, padding: '4px 10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.95em' }}
                            aria-label="Hoja de vida equipo"
                          >
                            Hoja de vida
                          </button>
                        </a>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredEquipos.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={headCells.length} align="center">No hay equipos para mostrar</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '16px', gap: '16px' }}>
            <a href="http://26.95.85.140:5174/formularios/equipos" style={{ textDecoration: 'none' }}>
              <button style={{ background: '#1565c0', color: 'white', border: 'none', borderRadius: 4, padding: '8px 20px', fontWeight: 'bold', cursor: 'pointer' }}>
                Agregar equipo
              </button>
            </a>
            <ExportEquiposButton equipos={equipos} />
          </div>
        </Paper>
        {/* Instrucciones y botón de importar debajo de la tabla, con estilo institucional */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 32, marginTop: 32, justifyContent: 'center' }}>
          <Paper style={{ padding: '32px 32px 24px 32px', background: '#E3F2FD', borderRadius: '16px', boxShadow: '0 2px 12px #1565c033', flex: 1, minWidth: 700, maxWidth: 1100, display: 'flex', flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div style={{ flex: 1, minWidth: 400 }}>
              <div style={{ marginBottom: 16 }}>
                <a href="/ejemplo_equipos.xlsx" download style={{ color: '#1565c0', fontWeight: 'bold', textDecoration: 'underline', fontSize: '1.1em' }}>
                  Descargar archivo ejemplo (.xlsx)
                </a>
              </div>
              <h2 style={{ color: '#1565c0', fontWeight: 'bold', marginBottom: 18, fontSize: '1.7rem', textAlign: 'left', letterSpacing: '1px' }}>Registrar Equipos</h2>
              <b style={{ color: '#1565c0', fontSize: '1.15em' }}>Instrucciones para importar equipos masivamente:</b>
              <ul style={{ margin: '16px 0 0 24px', fontSize: '1.1em', color: '#222' }}>
                <li>El archivo debe ser <b>Excel (.xlsx)</b>.</li>
                <li>Debe tener <b>solo una hoja de cálculo</b> y ser la primera (Hoja1).</li>
                <li>La información debe estar en el siguiente orden de columnas:</li>
              </ul>
              <table style={{ width: '100%', margin: '16px 0', borderCollapse: 'collapse', fontSize: '1.08em' }}>
                <thead>
                  <tr style={{ color: '#1565c0', fontWeight: 'bold', background: '#eaf4fb' }}>
                    <th style={{ padding: '6px 12px' }}>Columna</th>
                    <th style={{ padding: '6px 12px' }}>Dato</th>
                    <th style={{ padding: '6px 12px' }}>Descripción</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>A</td><td><b>serial</b></td><td>Número de serie único</td></tr>
                  <tr><td>B</td><td><b>marca</b></td><td>Marca del equipo</td></tr>
                  <tr><td>C</td><td><b>referencia</b></td><td>Referencia o modelo</td></tr>
                  <tr><td>D</td><td><b>fechaCompra</b></td><td>DD/MM/YYYY o YYYY-MM-DD</td></tr>
                  <tr><td>E</td><td><b>placaSena</b></td><td>Placa institucional</td></tr>
                  <tr><td>F</td><td><b>tipoEquipo</b></td><td>ID existente en el sistema </td></tr>
                  <tr><td>G</td><td><b>cuentaDante</b></td><td>Documento del cuentaDante</td></tr>
                  <tr><td>H</td><td><b>sede</b></td><td>Siempre es 1</td></tr>
                  <tr><td>I</td><td><b>subsede</b></td><td>ID existente en el sistema </td></tr>
                  <tr><td>J</td><td><b>dependencia</b></td><td>ID existente en el sistema</td></tr>
                  <tr><td>K</td><td><b>ambiente</b></td><td>ID existente en el sistema</td></tr>
                  <tr><td>L</td><td><b>imagenUrl</b></td><td>Opcional</td></tr>
                  <tr><td>M</td><td><b>macWifi</b></td><td>Opcional</td></tr>
                  <tr><td>N</td><td><b>macEthernet</b></td><td>Opcional</td></tr>
                </tbody>
              </table>
              <ul style={{ marginLeft: 24, fontSize: '1.1em', color: '#222' }}>
                <li><b>Todos los datos son obligatorios</b> excepto imagenUrl, macWifi y macEthernet.</li>
                <li>Los <b>IDs</b> deben existir previamente en el sistema.</li>
                <li>Si corriges algún error en el archivo, <b>guarda los cambios</b>, recarga la página e ingresa el archivo nuevamente.</li>
                <li>El sistema te notificará si cometes algún error en el registro.</li>
                <li>Si el sistema no permite el registro y tampoco te especifica el problema, revisa tu conexión a internet. Si aún no funciona, intenta recargar la página o iniciar sesión de nuevo.</li>
              </ul>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', minWidth: 220, marginLeft: 32, marginTop: 16 }}>
              <ImportButton />
            </div>
          </Paper>
        </div>
        <FormControlLabel
          control={<Switch checked={dense} onChange={() => setDense(!dense)} />}
          label="Cambiar estilo"
        />
        {/* Modal de edición */}
        <Dialog open={openEdit} onClose={() => setOpenEdit(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Editar Equipo</DialogTitle>
          <DialogContent>
            {editEquipo && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <TextField
                  label="Fecha Compra"
                  name="fechaCompra"
                  value={editValues.fechaCompra}
                  onChange={handleEditChange}
                  fullWidth
                  margin="dense"
                />
                <TextField
                  label="Serial"
                  name="serial"
                  value={editValues.serial}
                  onChange={handleEditChange}
                  fullWidth
                  margin="dense"
                />
                <TextField
                  label="Marca"
                  name="marca"
                  value={editValues.marca}
                  onChange={handleEditChange}
                  fullWidth
                  margin="dense"
                />
                <TextField
                  label="Referencia"
                  name="referencia"
                  value={editValues.referencia}
                  onChange={handleEditChange}
                  fullWidth
                  margin="dense"
                />
                <Select
                  label="Cuenta Dante"
                  name="cuentaDante"
                  value={editValues.cuentaDante}
                  onChange={handleEditChange}
                  fullWidth
                  displayEmpty
                  style={{ marginBottom: 16 }}
                >
                  <MenuItem value=""><em>Seleccione cuenta Dante</em></MenuItem>
                  {(Array.isArray(cuentadantes) ? cuentadantes : []).filter(cd => cd && cd.nombre).map((cd) => (
                    <MenuItem key={cd.documento} value={cd.documento}>{cd.nombre}</MenuItem>
                  ))}
                </Select>
                <TextField
                  label="Placa Sena"
                  name="placaSena"
                  value={editValues.placaSena}
                  onChange={handleEditChange}
                  fullWidth
                  margin="dense"
                />
                <TextField
                  label="MAC Wifi"
                  name="macWifi"
                  value={editValues.macWifi}
                  onChange={handleEditChange}
                  fullWidth
                  margin="dense"
                />
                <TextField
                  label="MAC Ethernet"
                  name="macEthernet"
                  value={editValues.macEthernet}
                  onChange={handleEditChange}
                  fullWidth
                  margin="dense"
                />
                <Select
                  label="Tipo Equipo"
                  name="tipoEquipo"
                  value={editValues.tipoEquipo}
                  onChange={handleEditChange}
                  fullWidth
                  displayEmpty
                  style={{ marginBottom: 16 }}
                >
                  <MenuItem value=""><em>Seleccione tipo equipo</em></MenuItem>
                  {(Array.isArray(tipoEquipos) ? tipoEquipos : []).filter(te => te && te.nombre).map((te) => (
                    <MenuItem key={te.id} value={te.id}>{te.nombre}</MenuItem>
                  ))}
                </Select>
                <Select
                  label="Subsede"
                  name="subsede"
                  value={editValues.subsede}
                  onChange={handleEditChange}
                  fullWidth
                  displayEmpty
                  style={{ marginBottom: 16 }}
                >
                  <MenuItem value=""><em>Seleccione subsede</em></MenuItem>
                  {(Array.isArray(subsedes) ? subsedes : []).filter(s => s && s.nombre).map((s) => (
                    <MenuItem key={s.idSubsede} value={s.idSubsede}>{s.nombre}</MenuItem>
                  ))}
                </Select>
                <Select
                  label="Ambiente"
                  name="ambiente"
                  value={editValues.ambiente}
                  onChange={handleEditChange}
                  fullWidth
                  displayEmpty
                  style={{ marginBottom: 16 }}
                >
                  <MenuItem value=""><em>Seleccione ambiente</em></MenuItem>
                  {(Array.isArray(ambientes) ? ambientes : []).filter(a => a && a.nombre).map((a) => (
                    <MenuItem key={a.idAmbiente} value={a.idAmbiente}>{a.nombre}</MenuItem>
                  ))}
                </Select>
                <TextField
                  label="Estado"
                  name="estado"
                  value={editValues.estado}
                  onChange={handleEditChange}
                  fullWidth
                  margin="dense"
                  select
                >
                  <MenuItem value="Activo">Activo</MenuItem>
                  <MenuItem value="Inactivo">Inactivo</MenuItem>
                </TextField>
              </div>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenEdit(false)} color="secondary" disabled={saving}>Cancelar</Button>
            <Button onClick={handleSaveEdit} color="primary" variant="contained" disabled={saving}>Guardar</Button>
          </DialogActions>
        </Dialog>
      </div>
    </div>
  );
}

export default ListaEquipos;
