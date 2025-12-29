import React, { useEffect, useState } from 'react';
import { styled } from '@mui/material/styles';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  FormControlLabel,
  Switch,
  Container,
  Grid,
  IconButton,
} from '@mui/material';
import TableSortLabel from '@mui/material/TableSortLabel';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import useGetData from '../../hooks/useGetData';
import usePutData from '../../hooks/usePutData';
import { Select } from '@/components/forms/elements/select';

const headCells = [
  // { id: 'seleccion', numeric: false, disablePadding: false, label: '' },
  { id: 'idAmbiente', numeric: false, disablePadding: false, label: 'ID' },
  { id: 'nombre', numeric: false, disablePadding: false, label: 'Nombre' },
  { id: 'dependencia', numeric: false, disablePadding: false, label: 'Dependencia' },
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

const StyledTextField = styled(TextField)(({ theme }) => ({
  minWidth: 150
}));

export function ListaAmbientes() {
  const { data, error, loading } = useGetData(["ambientes", "dependencias"]);
  const ambientes = data?.ambientes || [];
  const dependencias = data?.dependencias || [];
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('id');
  //
  const [dense, setDense] = useState(false);
  const [filter, setFilter] = useState('');
  const [editMode, setEditMode] = useState(null);
  const [editedRow, setEditedRow] = useState({});
  
  const handlePutData = usePutData(`ambientes`, () => {
    setEditMode(null);
  });
  
  const handleEditClick = (event, row) => {
    if (editMode === row.idAmbiente) {
      console.log(editMode);
      console.log(editedRow);
      // Save changes to backend using custom hook
      handlePutData({ ...editedRow, idAmbiente: row.idAmbiente });
    } else {
      setEditMode(row.idAmbiente);
      setEditedRow(row);
    }
  };
  
  const handleInputChange = (event, field) => {
    const value = event.target.value;
    setEditedRow((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };
  

  useEffect(() => {
    if (loading) {
      console.log('Cargando datos...');
    } else if (error) {
      console.error('Error al obtener los datos:', error);
    } else {
      console.log('Datos obtenidos:', ambientes);
    }
  }, [data, error, loading]);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleFilterChange = (event) => {
    setFilter(event.target.value);
  };

  const handleChangeDense = (event) => {
    setDense(event.target.checked);
  };

  // ...

  const filteredAmbientes = ambientes.filter(ambiente =>
    ambiente.nombre.toLowerCase().includes(filter.toLowerCase())
  );

  const sortedAmbientes = stableSort(filteredAmbientes, getComparator(order, orderBy));


  return (
    <Container maxWidth="xl">
      <Grid container spacing={3} marginTop={3} padding={3}>
        <Grid item xs={12}>
          <h1 className="text-center my-2 mb-3 text-xl font-semibold">Lista Ambientes</h1>
          <TextField
            label="Buscar ambiente"
            variant="outlined"
            value={filter}
            onChange={handleFilterChange}
            fullWidth
            placeholder="Ej: nombre"
            InputProps={{
              startAdornment: <SearchIcon style={{ color: '#1565c0', marginRight: 8 }} />,
            }}
            style={{ marginBottom: 10 }}
          />
          <Paper>
      <TableContainer style={{ maxHeight: 700, minWidth: 1200, overflowY: 'auto', overflowX: 'hidden' }}>
        <Table
          aria-labelledby="tableTitle"
          size={dense ? 'small' : 'medium'}
          aria-label="enhanced table"
          stickyHeader
        >
                <TableHead>
                  <TableRow>
                    {headCells.map((headCell) => (
                      <StyledTableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                      >
                        <TableSortLabel
                          active={orderBy === headCell.id}
                          direction={orderBy === headCell.id ? order : 'asc'}
                          onClick={() => handleRequestSort(headCell.id)}
                        >
                          {headCell.label}
                        </TableSortLabel>
                      </StyledTableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sortedAmbientes
                    .map((row, index) => {
                      console.log(row);
                      const labelId = `enhanced-table-checkbox-${index}`;

                      return (
                        <React.Fragment key={row.idAmbiente}>
                          <TableRow
                            hover
                            role="checkbox"
                            // aria-checked removed: no selection logic
                            tabIndex={-1}
                            // selected removed: no selection logic
                          >
                            {editMode === row.idAmbiente ? (
                              <>
                              <TableCell>
                                {editMode === row.idAmbiente ? (
                                  <StyledTextField
                                    value={editedRow.idAmbiente}
                                    onChange={(event) => handleInputChange(event, 'idAmbiente')}
                                  />
                                ) : (
                                  row.idAmbiente
                                )}
                              </TableCell>
                              <TableCell>
                                {editMode === row.idAmbiente ? (
                                  <StyledTextField
                                    value={editedRow.nombre}
                                    onChange={(event) => handleInputChange(event, 'nombre')}
                                  />
                                ) : (
                                  row.nombre
                                )}
                              </TableCell>
                              <TableCell>
                                {editMode === row.idAmbiente ? (
                                  <Select
                                  name="dependencia"
                                  value={editedRow.dependencia ? editedRow.dependencia.idDependencia : ''}
                                  onChange={(event) => handleInputChange(event, 'dependencia')}
                                  options={(Array.isArray(dependencias) ? dependencias : []).filter(dependencia => dependencia && dependencia.nombre).map(dependencia => ({ value: dependencia.idDependencia, label: dependencia.nombre }))}
                                  style={{ height: '60px' }}
                                />
                                ) : (
                                  row.dependencia.nombre
                                )}
                              </TableCell>
                              <TableCell padding="checkbox">
                                <IconButton onClick={(event) => handleEditClick(event, row)}>
                                 {editMode === row.idAmbiente ? <SaveIcon /> : <EditIcon />}
                                </IconButton>
                              </TableCell>
                              </>
                            ) : (
                              <>
                                <TableCell component="th" id={labelId} scope="row">
                                 {row.idAmbiente}
                                </TableCell>
                                <TableCell>{row.nombre}</TableCell>                             
                                <TableCell>{row.dependencia.nombre}</TableCell>                                
                                <TableCell padding="checkbox">
                                  <IconButton onClick={(event) => handleEditClick(event, row)}>
                                    {editMode === row.idAmbiente ? <SaveIcon /> : <EditIcon />}
                                  </IconButton>
                                </TableCell>
                              </>
                            )}
                          </TableRow>
                        </React.Fragment>
                      );
                    })}
                  {/* Sin filas vacías ni paginación */}
                </TableBody>
              </Table>
            </TableContainer>
            {/* Sin paginación */}
          </Paper>
          <FormControlLabel
            control={<Switch checked={dense} onChange={handleChangeDense} />}
            label="Cambiar estilo"
          />
        </Grid>
      </Grid>
    </Container>
  );
}

export default ListaAmbientes;
