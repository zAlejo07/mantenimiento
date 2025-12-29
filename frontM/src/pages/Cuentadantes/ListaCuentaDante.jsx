import React, { useEffect, useState } from 'react';
import { styled } from '@mui/material/styles';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  IconButton,
  TextField,
  FormControlLabel,
  Switch,
  Paper
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import useGetData from '../../hooks/useGetData';
import usePutData from '../../hooks/usePutData';
import { Select } from '@/components/forms/elements/select';

const headCells = [
  // { id: 'seleccion', numeric: false, disablePadding: false, label: '' },
  { id: 'documento', numeric: false, disablePadding: false, label: 'Documento' },
  { id: 'nombre', numeric: false, disablePadding: false, label: 'Nombre' },
  { id: 'dependencia', numeric: false, disablePadding: false, label: 'Dependencia' },
  { id: 'departamento', numeric: false, disablePadding: false, label: 'Departamento' },
  { id: 'tipoContrato', numeric: false, disablePadding: false, label: 'Tipo Contrato' },
  { id: 'estado', numeric: false, disablePadding: false, label: 'Estado' },
  { id: 'acciones', numeric: false, disablePadding: false, label: 'Acciones' },
];

function descendingComparator(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) {
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    return 1;
  }
  return 0;
}

function getComparator(order, orderBy) {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

function stableSort(array, comparator) {
  const stabilizedThis = array.map((el, index) => [el, index]);
  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });
  return stabilizedThis.map((el) => el[0]);
}

const StyledTableCell = styled(TableCell)({
  backgroundColor: '#f5f5f5',
  color: '#1565c0',
  fontWeight: 'bold',
});

const StyledTextField = styled(TextField)({
  minWidth: 150
});

export function ListaCuentaDante() {
  const { data, error, loading } = useGetData(["cuentadantes"]);
  const cuentadantes = data?.cuentadantes || [];
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('documento');
  //
  const [page, setPage] = useState(0);
  const [dense, setDense] = useState(false);
  const [rowsPerPage] = useState(1000); // Show all records
  const [filter, setFilter] = useState('');
  const [editMode, setEditMode] = useState(null);
  const [editedRow, setEditedRow] = useState({});
  
  const handlePutData = usePutData(`cuentadantes`, () => {
    setEditMode(null);
  });
  
  const handleEditClick = (event, row) => {
    if (editMode === row.documento) {
      console.log('Updating:', editedRow);
      const updatedRow = {
        ...editedRow,
        estado: {
          idEstado: editedRow.estado.idEstado,
          estado: editedRow.estado.estado 
        },
        serial: row.documento
      };
      console.log(updatedRow);
      handlePutData(updatedRow);
    } else {
      setEditMode(row.documento);
      setEditedRow(row);
    }
  };
  
  const handleInputChange = (event, field) => {
    const value = event.target.value;
    if (field === 'estado') {
      setEditedRow((prevState) => ({
        ...prevState,
        estado: {
          ...prevState.estado,
          estado: value === "Activo",
          idEstado: value === "Activo" ? 1 : 2
        }
      }));
    } else {
      setEditedRow((prevState) => ({
        ...prevState,
        [field]: value
      }));
    }
  };

  useEffect(() => {
    if (loading) {
      console.log('Cargando datos...');
    } else if (error) {
      console.error('Error al obtener los datos:', error);
    } else {
      console.log('Datos obtenidos:', cuentadantes);
    }
  }, [data, error, loading]);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // Removed unused handleClick, handleChangePage, handleChangeRowsPerPage

  const handleFilterChange = (event) => {
    setFilter(event.target.value);
    setPage(0);
  };

  const handleChangeDense = (event) => {
    setDense(event.target.checked);
  };

  // Removed isSelected since selected state is not used

  const filteredCuentaDantes = cuentadantes.filter(cuentadante =>
    cuentadante.nombre.toLowerCase().includes(filter.toLowerCase()) ||
    cuentadante.dependencia.toLowerCase().includes(filter.toLowerCase()) ||
    cuentadante.departamento.toLowerCase().includes(filter.toLowerCase()) ||
    cuentadante.tipoContrato.toLowerCase().includes(filter.toLowerCase()) 
  );

  const sortedCuentaDantes = stableSort(filteredCuentaDantes, getComparator(order, orderBy));

  const emptyRows = rowsPerPage - Math.min(rowsPerPage, sortedCuentaDantes.length - page * rowsPerPage);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
      <div style={{ width: '95%', maxWidth: '1800px' }}>
          <h1 className="text-center my-2 mb-3 text-xl font-semibold">Lista Cuentadantes</h1>
          <TextField
            label="Buscar cuentadante"
            variant="outlined"
            value={filter}
            onChange={handleFilterChange}
            fullWidth
            placeholder="Ej: nombre, dependencia, tipo de contrato"
            InputProps={{
              startAdornment: <SearchIcon style={{ color: '#1565c0', marginRight: 8 }} />, 
            }}
            style={{ marginBottom: 10 }}
          />
          <Paper>
            <TableContainer style={{ height: '700px', width: '100%', overflowY: 'auto', minWidth: '1200px' }}>
              <Table
                aria-labelledby="tableTitle"
                size={dense ? 'small' : 'medium'}
                aria-label="enhanced table"
                stickyHeader
                style={{ tableLayout: 'auto', width: '100%' }}
              >
                <TableHead>
                  <TableRow>
                    {headCells.map((headCell) => {
                      let colWidth = '10%';
                      if (headCell.id === 'documento') colWidth = '14%';
                      if (headCell.id === 'nombre') colWidth = '18%';
                      if (headCell.id === 'dependencia') colWidth = '15%';
                      if (headCell.id === 'departamento') colWidth = '13%';
                      if (headCell.id === 'tipoContrato') colWidth = '13%';
                      if (headCell.id === 'estado') colWidth = '9%';
                      if (headCell.id === 'acciones') colWidth = '9%';
                      return (
                        <StyledTableCell
                          key={headCell.id}
                          align={headCell.numeric ? 'right' : 'left'}
                          padding={headCell.disablePadding ? 'none' : 'normal'}
                          sortDirection={orderBy === headCell.id ? order : false}
                          style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', minHeight: 48, width: colWidth }}
                        >
                          <TableSortLabel
                            active={orderBy === headCell.id}
                            direction={orderBy === headCell.id ? order : 'asc'}
                            onClick={() => handleRequestSort(headCell.id)}
                          >
                            {headCell.label}
                          </TableSortLabel>
                        </StyledTableCell>
                      );
                    })}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sortedCuentaDantes
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((row, index) => {
                      console.log(row);
                      const labelId = `enhanced-table-checkbox-${index}`;

                      return (
                        <React.Fragment key={row.documento}>
                          <TableRow
                            hover
                            role="checkbox"
                            tabIndex={-1}
                          >
                            {/* ...existing code... */}
                            {editMode === row.documento ? (
                              <>
                              <TableCell>
                                {editMode === row.documento ? (
                                  <StyledTextField
                                    value={editedRow.documento}
                                    onChange={(event) => handleInputChange(event, 'documento')}
                                  />
                                ) : (
                                  row.documento
                                )}
                              </TableCell>
                              <TableCell>
                                {editMode === row.documento ? (
                                  <StyledTextField
                                    value={editedRow.nombre}
                                    onChange={(event) => handleInputChange(event, 'nombre')}
                                  />
                                ) : (
                                  row.nombre
                                )}
                              </TableCell>
                              <TableCell>
                                {editMode === row.documento ? (
                                  <StyledTextField
                                    value={editedRow.dependencia}
                                    onChange={(event) => handleInputChange(event, 'dependencia')}
                                  />
                                ) : (
                                  row.dependencia
                                )}
                              </TableCell>
                              <TableCell>
                                {editMode === row.documento ? (
                                  <StyledTextField
                                    value={editedRow.departamento}
                                    onChange={(event) => handleInputChange(event, 'departamento')}
                                  />
                                ) : (
                                  row.departamento
                                )}
                              </TableCell>
                              <TableCell>
                                {editMode === row.documento ? (
                                  <Select
                                    name="tipoContrato"
                                    onChange={(event) => handleInputChange(event, 'tipoContrato')}
                                    value={editedRow.tipoContrato}
                                    style={{ height: '60px' }}
                                    options={[
                                      {
                                        value: "Vinculado",
                                        label: "Vinculado",
                                       },
                                      {
                                        value: "Contratista",
                                        label: "Contratista",
                                      },
                                    ]}
                                  />
                                ) : (
                                  row.tipoContrato
                                )}
                            </TableCell> 

                            <TableCell>
                              {editMode === row.documento ? (
                                <Select
                                  name="estado"
                                  onChange={(event) => handleInputChange(event, 'estado')}
                                  value={editedRow.estado.estado ? "Activo" : "Inactivo"}
                                  style={{ height: '60px' }}
                                  options={[
                                    {
                                      value: "Activo",
                                      label: "Activo",
                                    },
                                    {
                                      value: "Inactivo",
                                      label: "Inactivo",
                                    },
                                  ]}
                                />
                                ) : (
                                  row.estado.estado ? "Activo" : "Inactivo"
                                )}
                              </TableCell>

                              <TableCell padding="checkbox">
                                <IconButton onClick={(event) => handleEditClick(event, row)}>
                                 {editMode === row.documento ? <SaveIcon /> : <EditIcon />}
                                </IconButton>
                              </TableCell>
                              </>
                            ) : (
                              <>
                                <TableCell component="th" id={labelId} scope="row">
                                 {row.documento}
                                </TableCell>
                                <TableCell>{row.nombre}</TableCell>
                                <TableCell>{row.dependencia}</TableCell>
                                <TableCell>{row.departamento}</TableCell>
                                <TableCell>{row.tipoContrato}</TableCell>
                                <TableCell>{row.estado.estado ? "Activo" : "Inactivo"}</TableCell>                                     
                                <TableCell padding="checkbox">
                                  <IconButton onClick={(event) => handleEditClick(event, row)}>
                                    {editMode === row.documento ? <SaveIcon /> : <EditIcon />}
                                  </IconButton>
                                </TableCell>
                              </>
                            )}
                          </TableRow>
                          {/* ...existing code... */}
                        </React.Fragment>
                      );
                    })}
                  {emptyRows > 0 && (
                    <TableRow style={{ height: (dense ? 33 : 53) * emptyRows }}>
                      <TableCell colSpan={6} />
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '16px' }}>
              {/* <ImportButton />
              <ExportCuentaDantesButton cuentadantes={sortedCuentaDantes} /> */}
            </div>
          </Paper>
          <FormControlLabel
            control={<Switch checked={dense} onChange={handleChangeDense} />}
            label="Cambiar estilo"
          />
      </div>
    </div>
  );
}

export default ListaCuentaDante;
