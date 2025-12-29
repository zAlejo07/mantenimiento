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

const headCells = [
  { id: 'idSubsede', numeric: false, disablePadding: false, label: 'Código' },
  { id: 'nombre', numeric: false, disablePadding: false, label: 'Nombre' },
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

export function ListaSubsedes() {
  const { data, error, loading } = useGetData(["subsedes"]);
  const subsedes = data?.subsedes || [];
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('idSubsede');
  //
  const [dense, setDense] = useState(false);
  const [filter, setFilter] = useState('');
  const [editMode, setEditMode] = useState(null);
  const [editedRow, setEditedRow] = useState({});
  
  const handlePutData = usePutData(`subsedes`, () => {
    setEditMode(null);
  });
  
  const handleEditClick = (event, row) => {
    if (editMode === row.idSubsede) {
      console.log(editMode);
      // Save changes to backend using custom hook
      handlePutData({ ...editedRow, idSubsede: row.idSubsede });
    } else {
      setEditMode(row.idSubsede);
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
      console.log('Datos obtenidos:', subsedes);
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

  const filteredSubsedes = subsedes.filter(subsede =>
    subsede.nombre.toLowerCase().includes(filter.toLowerCase())
  );

  const sortedSubsedes = stableSort(filteredSubsedes, getComparator(order, orderBy));


  return (
    <Container maxWidth="xl">
      <Grid container spacing={3} marginTop={3} padding={3}>
        <Grid item xs={12}>
        <h1 className="text-center my-2 mb-3 text-xl font-semibold">Lista Subsedes</h1>
          <TextField
            label="Buscar subsede"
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
                  {sortedSubsedes
                    .map((row, index) => {
                      console.log(row);
                      const labelId = `enhanced-table-checkbox-${index}`;

                      return (
                        <React.Fragment key={row.idSubsede}>
                          <TableRow
                            hover
                            role="checkbox"
                            // aria-checked removed: no selection logic
                            tabIndex={-1}
                            // selected removed: no selection logic
                          >
                            {/* <TableCell>
                              <IconButton aria-label="expand row" size="small" onClick={(event) => handleClick(event, row.serial)}>
                                {isItemSelected ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                              </IconButton>
                            </TableCell> */}
                            {editMode === row.idSubsede ? (
                              <>
                              <TableCell>
                                {editMode === row.idSubsede ? (
                                  <StyledTextField
                                    value={editedRow.idSubsede}
                                    onChange={(event) => handleInputChange(event, 'idSubsede')}
                                  />
                                ) : (
                                  row.idSubsede
                                )}
                              </TableCell>
                              <TableCell>
                                {editMode === row.idSubsede ? (
                                  <StyledTextField
                                    value={editedRow.nombre}
                                    onChange={(event) => handleInputChange(event, 'nombre')}
                                  />
                                ) : (
                                  row.nombre
                                )}
                              </TableCell>
                              <TableCell padding="checkbox">
                                <IconButton onClick={(event) => handleEditClick(event, row)}>
                                 {editMode === row.idSubsede ? <SaveIcon /> : <EditIcon />}
                                </IconButton>
                              </TableCell>
                              </>
                            ) : (
                              <>
                                <TableCell component="th" id={labelId} scope="row">
                                 {row.codigo}
                                </TableCell>
                                <TableCell>{row.nombre}</TableCell>
                                {/* <TableCell>{row.estado ? <ToggleOnIcon color='primary' /> : <ToggleOffIcon sx={{ fontSize: 30 }} color='primary' />}</TableCell>                                 */}
                                <TableCell padding="checkbox">
                                  <IconButton onClick={(event) => handleEditClick(event, row)}>
                                    {editMode === row.id ? <SaveIcon /> : <EditIcon />}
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

export default ListaSubsedes;
