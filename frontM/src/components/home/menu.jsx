import * as React from 'react';
import { useContext, useEffect } from 'react';
import { Divider, IconButton, List, ListItemIcon, ListItemButton, ListItemText, Toolbar, Typography, styled, useMediaQuery } from "@mui/material";
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import LogoutIcon from '@mui/icons-material/Logout';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { mainListItems, secondaryListItems as originalSecondaryListItems } from './listItems';
import { CustomListItem } from './listItems';
import HomeIcon from '@mui/icons-material/Home';
import LaptopIcon from '@mui/icons-material/Laptop';
import EngineeringIcon from '@mui/icons-material/Engineering';
import PeopleIcon from '@mui/icons-material/People';
import AssignmentIcon from '@mui/icons-material/Assignment';
import ListAltIcon from '@mui/icons-material/ListAlt';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import DvrIcon from '@mui/icons-material/Dvr';
import { getUserRole } from '../../helpers/getUserRole';
import Logo1 from '../../assets/Sena1.png';
import MuiAppBar from '@mui/material/AppBar';
import MuiDrawer from '@mui/material/Drawer';
import { useNavigate } from 'react-router-dom';
import { MantenContext } from '../../Context';
import { useTheme } from '@mui/material/styles';

const drawerWidth = 240;

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  maxWidth: '100%',
  flexShrink: 0,
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const CustomDivider = styled(Divider)(({ theme }) => ({
  borderBottomWidth: '4px',
  marginTop: theme.spacing(1),
  marginBottom: theme.spacing(1),
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    '& .MuiDrawer-paper': {
      position: 'relative',
      whiteSpace: 'nowrap',
      width: drawerWidth,
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
      boxSizing: 'border-box',
      ...(!open && {
        overflowX: 'hidden',
        transition: theme.transitions.create('width', {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.leavingScreen,
        }),
        width: theme.spacing(7),
        [theme.breakpoints.up('sm')]: {
          width: theme.spacing(9),
        },
      }),
    },
  }),
);

export const Menu = () => {
  const [open, setOpen] = React.useState(true);
  const navigate = useNavigate();
  const { setTokenSession, tokenSession, loader } = useContext(MantenContext);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  let rol = getUserRole(tokenSession);
  // Normaliza el rol para evitar problemas de formato
  const rolNorm = (rol && typeof rol === 'string') ? rol.trim().toUpperCase() : '';
  // Log para depuración
  console.log('Token en contexto:', tokenSession);
  console.log('Rol extraído:', rol);
  console.log('Rol normalizado:', rolNorm, 'Longitud:', rolNorm.length);
  useEffect(() => {
    if (isMobile) {
      setOpen(false);
    }
  }, [isMobile]);

  const toggleDrawer = () => {
    setOpen(!open);
  };

  useEffect(() => {
    if (isMobile) {
      setOpen(false);
    }
  }, [isMobile]);

  const handleLogout = () => {
    setTokenSession(null);
    navigate('/login');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  // Menú principal según rol
  let filteredMainListItems = [];
  let filteredSecondaryListItems = [];
  if (rolNorm === 'ADMINISTRADOR') {
    filteredMainListItems = [
      <React.Fragment key="admin">
        <CustomListItem to="/admin" icon={<HomeIcon color='primary' />} text="Inicio" />
        <CustomListItem to="/equipos/lista" icon={<LaptopIcon color='primary' />} text="Equipos" />
        <CustomListItem to="/mantenimientos/lista" icon={<EngineeringIcon color='primary' />} text="Mantenimiento" />
        <CustomListItem to="/usuarios/lista" icon={<PeopleIcon color='primary' />} text="Usuarios" />
      </React.Fragment>
    ];
    filteredSecondaryListItems = [
      <React.Fragment key="admin-sec">
        <CustomListItem to="/formularios" icon={<AssignmentIcon color='primary' />} text="Formularios" />
        <CustomListItem to="/listas" icon={<ListAltIcon color='primary' />} text="Listas" />
        <CustomListItem to="/asignacionRoles" icon={<AssignmentIndIcon color='primary' />} text="Asignación roles" />
        <CustomListItem to="/asignacionEquipos" icon={<DvrIcon color='primary' />} text="Asignación equipos" />
      </React.Fragment>
    ];
  } else if (rolNorm.includes('TECNICO') || rolNorm.includes('CAMPO')) {
    filteredMainListItems = [
      <React.Fragment key="tecnico">
        <CustomListItem to="/admin" icon={<HomeIcon color='primary' />} text="Inicio" />
        <CustomListItem to="/equipos/lista" icon={<LaptopIcon color='primary' />} text="Equipos" />
        <CustomListItem to="/mantenimientos/lista" icon={<EngineeringIcon color='primary' />} text="Mantenimiento" />
      </React.Fragment>
    ];
    filteredSecondaryListItems = [
      <React.Fragment key="tecnico-sec">
        <CustomListItem to="/listas" icon={<ListAltIcon color='primary' />} text="Listas" />
      </React.Fragment>
    ];
  } else if (rolNorm.includes('CONSULTA')) {
    filteredMainListItems = [
      <React.Fragment key="consulta">
        <CustomListItem to="/admin" icon={<HomeIcon color='primary' />} text="Inicio" />
        <CustomListItem to="/equipos/lista" icon={<LaptopIcon color='primary' />} text="Equipos" />
        <CustomListItem to="/mantenimientos/lista" icon={<EngineeringIcon color='primary' />} text="Mantenimiento" />
      </React.Fragment>
    ];
    filteredSecondaryListItems = [
      <React.Fragment key="consulta-sec">
        <CustomListItem to="/listas" icon={<ListAltIcon color='primary' />} text="Listas" />
      </React.Fragment>
    ];
  }

  const secondaryListItems = (
    <>
      {filteredSecondaryListItems}
      <CustomDivider />
      <ListItemButton onClick={handleLogout} >
        <ListItemIcon>
          <LogoutIcon color="primary" />
        </ListItemIcon>
        <ListItemText primaryTypographyProps={{ color: 'primary', fontWeight: 'bold' }} primary="Cerrar sesión" />
      </ListItemButton>
    </>
  );

  return (
    <>
      <AppBar position="absolute" open={open}>
        <Toolbar sx={{ pr: '24px', display: 'flex', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              edge="start"
              color="primary"
              aria-label="open drawer"
              onClick={toggleDrawer}
              sx={{
                marginRight: '36px',
                ...(open && { display: 'none' }),
              }}
            >
              <MenuIcon color='secondary'/>
            </IconButton>
            <IconButton
              edge="start"
              color="primary"
              aria-label="go back"
              onClick={handleGoBack}
              sx={{ marginRight: '16px' }}
            >
              <ArrowBackIcon color='secondary' />
            </IconButton>
            <Typography
              component="h1"
              variant="h6"
              color="secondary"
              noWrap
              sx={{ flexGrow: 1 }}
            >
              Software de mantenimientos
            </Typography>
          </div>
          <a href='/admin'>
            <img
              src={Logo1}
              alt="My Image"
              style={{ width: 60, height: 60, objectFit: 'cover', marginTop: 5 }}
            />
          </a>
        </Toolbar>
      </AppBar>
      <Drawer variant="permanent" open={open}>
        <Toolbar
          sx={{
            display: 'flex',  
            alignItems: 'center',
            justifyContent: 'flex-end',
            px: [1],
          }}
        >
          <IconButton onClick={toggleDrawer} sx={{ "$hover": { backgroundColor: "#e3f2fd"} }}>
            <ChevronLeftIcon color='primary' />
          </IconButton>
        </Toolbar>
        <Divider />
        <List component="nav">
          {filteredMainListItems}
          <CustomDivider/>
          {secondaryListItems}
          {(!rol || (typeof rol !== 'string') || rol.trim() === '') && (
            <ListItemText primaryTypographyProps={{ color: 'error', fontWeight: 'bold' }} primary="No se detectó el rol. Solo puedes cerrar sesión." />
          )}
        </List>
      </Drawer>
    </>
  );
}
