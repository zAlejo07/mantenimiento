import axiosInstance from '../helpers/axiosConfig';
import Swal from "sweetalert2";
import { useNavigate, useLocation } from "react-router-dom";
import { useSnackbar } from 'notistack';

const usePutData = (url) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { enqueueSnackbar } = useSnackbar();

  const confirmSubmit = (data) => {
    Swal.fire({
      title: '¿Estás seguro?',
      text: "Confirma que la información sea correcta.",
      icon: 'warning',
      iconColor: 'blue',
      showCancelButton: true,
      confirmButtonColor: '#039be5',
      cancelButtonColor: '#FF4747',
      confirmButtonText: 'Sí, estoy seguro!',
      cancelButtonText: 'Cancelar',
      customClass: {
        container: 'swal2-container', // Custom class for container
        popup: 'swal2-popup' // Custom class for popup
      }
    }).then((result) => {
      if (result.isConfirmed) {
        acceptSubmit(data);
      }
    });
  };

  const acceptSubmit = async (data) => {
    try {
      const endpoint = `${import.meta.env.VITE_API_URL}/${url}/${data.serial || data.idMantenimiento || data.idSubsede || data.idDependencia || data.idSubsede || data.idAmbiente}`;
      await axiosInstance.put(endpoint, data); 
      enqueueSnackbar('Información actualizada correctamente', { 
        variant: 'success',
        autoHideDuration: 3000,
      });
      // navigate("/admin", { replace: true });
    } catch (error) {
      console.log(data);
      
      let errorMessage = 'Error al actualizar la información';
      
      // Capturar diferentes formatos de error del backend
      if (error.response?.data) {
        const errorData = error.response.data;
        
        // Formato: { error: "mensaje" }
        if (errorData.error) {
          errorMessage = errorData.error;
        }
        // Formato: { message: "mensaje" }
        else if (errorData.message) {
          errorMessage = errorData.message;
        }
        // Formato: { errors: [{...}] } (validaciones)
        else if (errorData.errors && Array.isArray(errorData.errors)) {
          errorMessage = errorData.errors.map(e => e.msg || e.message).join(', ');
        }
        // Formato: texto plano del backend (err.message)
        else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
      }
      // Errores HTTP comunes
      else if (error.response?.status === 400) {
        errorMessage = 'Datos inválidos. Por favor verifique la información ingresada';
      } else if (error.response?.status === 404) {
        errorMessage = 'El registro no fue encontrado';
      } else if (error.response?.status === 409) {
        errorMessage = 'El registro ya existe con esos datos';
      } else if (error.response?.status === 500) {
        errorMessage = 'Error en el servidor. Intente nuevamente más tarde';
      }
      // Error de red o conexión
      else if (error.message) {
        errorMessage = `Error de conexión: ${error.message}`;
      }
      
      enqueueSnackbar(errorMessage, { 
        variant: 'error',
        autoHideDuration: 5000,
      });
      console.error('Error completo:', error);
    }
  };

  const handleSubmit = async (data) => {
    confirmSubmit(data);
  };

  return handleSubmit;
};

export default usePutData;
