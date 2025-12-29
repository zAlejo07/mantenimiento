import React, { useEffect, useState } from 'react';
import { styled } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Paper from '@mui/material/Paper';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import useGetData from '../../hooks/useGetData';
import { TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';

const headCells = [
  { id: 'placaSena', numeric: false, disablePadding: false, label: 'Placa Sena' },
  { id: 'subsede', numeric: false, disablePadding: false, label: 'Subsede' },
  { id: 'ambiente', numeric: false, disablePadding: false, label: 'Ambiente' },
  { id: 'cuentaDante', numeric: false, disablePadding: false, label: 'Cuentadante' },
  { id: 'tipoEquipo', numeric: false, disablePadding: false, label: 'Tipo de Equipo' },
];

function descendingComparator(a, b, orderBy) {
  if (orderBy === 'cuentaDante' || orderBy === 'subsede' || orderBy === 'ambiente' || orderBy === 'tipoEquipo') {
    const aValue = a[orderBy]?.nombre || '';
    const bValue = b[orderBy]?.nombre || '';
    if (bValue < aValue) {
      return -1;
    }
    if (bValue > aValue) {
      return 1;
    }
  } else {
    if (b[orderBy] < a[orderBy]) {
      return -1;
    }
    if (b[orderBy] > a[orderBy]) {
      return 1;
    }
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

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  backgroundColor: theme.palette.grey[200], // Fondo gris claro
  color: '#1565c0',
  fontWeight: 'bold',
}));


export default function EnhancedTable() {
  const { data, error, loading } = useGetData(["equipos"]);
  const equipos = data?.equipos || [];
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('fechaCompra');
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(0);
  const [dense, setDense] = useState(true);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (loading) {
      console.log('Cargando datos...');
    } else if (error) {
      console.error('Error al obtener los datos:', error);
    } else {
      console.log('Datos obtenidos:', equipos);
    }
  }, [data, error, loading]);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };


  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleFilterChange = (event) => {
    setFilter(event.target.value);
    setPage(0);
  };

  const handleChangeDense = (event) => {
    setDense(event.target.checked);
  };

  const filteredEquipos = (Array.isArray(equipos) ? equipos : [])
    .filter(equipo => equipo && equipo.cuentaDante && equipo.cuentaDante.nombre)
    .filter(equipo => {
      const searchTerm = filter.toLowerCase();
      return (
        (equipo.marca && equipo.marca.toLowerCase().includes(searchTerm)) ||
        (equipo.serial && equipo.serial.toLowerCase().includes(searchTerm)) ||
        (equipo.placaSena && equipo.placaSena.toLowerCase().includes(searchTerm)) ||
        (equipo.referencia && equipo.referencia.toLowerCase().includes(searchTerm)) ||
        (equipo.cuentaDante && equipo.cuentaDante.nombre && equipo.cuentaDante.nombre.toLowerCase().includes(searchTerm)) ||
        (equipo.subsede && equipo.subsede.nombre && equipo.subsede.nombre.toLowerCase().includes(searchTerm)) ||
        (equipo.ambiente && equipo.ambiente.nombre && equipo.ambiente.nombre.toLowerCase().includes(searchTerm)) ||
        (equipo.tipoEquipo && equipo.tipoEquipo.nombre && equipo.tipoEquipo.nombre.toLowerCase().includes(searchTerm)) ||
        (equipo.chequeos && equipo.chequeos.some(chequeo => 
          (chequeo.falla && chequeo.falla.toLowerCase().includes(searchTerm)) ||
          (chequeo.observaciones && chequeo.observaciones.toLowerCase().includes(searchTerm))
        )) ||
        (equipo.mantenimientos && equipo.mantenimientos.some(mant =>
          (mant.objetivo && mant.objetivo.toLowerCase().includes(searchTerm)) ||
          (mant.tipoMantenimiento && mant.tipoMantenimiento.toLowerCase().includes(searchTerm))
        ))
      );
    });

  return (
    <div>
      <TextField
        label="Buscar equipo"
        variant="outlined"
        value={filter}
        onChange={handleFilterChange}
        fullWidth
        placeholder="Ej: Marca, serial, placa, fallas, mantenimientos, cuentadante..."
        InputProps={{
          startAdornment: <SearchIcon style={{ color: '#1565c0', marginRight: 8 }} />,
        }}
        style={{ padding: '10px' }}
      />
      <Paper>
        <TableContainer style={{ maxHeight: 700, overflowY: 'auto' }}>
          <Table
            aria-labelledby="tableTitle"
            size={dense ? 'small' : 'medium'}
            aria-label="tabla equipos"
            stickyHeader
          >
            <TableHead>
              <TableRow>
                {headCells.map((headCell) => (
                  <StyledTableCell key={headCell.id}>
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
              {stableSort(filteredEquipos, getComparator(order, orderBy)).map((row, index) => {
                const labelId = `enhanced-table-checkbox-${index}`;
                return (
                  <TableRow hover tabIndex={-1} key={row.serial}>
                    <TableCell component="th" id={labelId} scope="row">
                      {row.placaSena || '-'}
                    </TableCell>
                    <TableCell>{row.subsede?.nombre || '-'}</TableCell>
                    <TableCell>{row.ambiente?.nombre || '-'}</TableCell>
                    <TableCell>{row.cuentaDante?.nombre || '-'}</TableCell>
                    <TableCell>{row.tipoEquipo?.nombre || '-'}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      <FormControlLabel
        control={<Switch checked={dense} onChange={handleChangeDense} />}
        label="Cambiar estilo"
      />
    </div>
  );
}
