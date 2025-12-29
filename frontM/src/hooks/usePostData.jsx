import axiosInstance from '../helpers/axiosConfig';
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from 'notistack';

const usePostData = (url, onSubmit, inputs, validations = {}) => {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();

    const validateInputs = () => {
        if (!validations || Object.keys(validations).length === 0) {
            return true; // Si no hay validaciones, se considera como válido
        }

        for (const [field, rules] of Object.entries(validations)) {
            for (const rule of rules) {
                if (!rule.validate(inputs[field])) {
                    enqueueSnackbar(rule.message, { 
                        variant: 'error',
                        autoHideDuration: 4000,
                    });
                    return false;
                }
            }
        }
        return true;
    };

    const acceptSubmit = async () => {
        try {
            await axiosInstance.post(`${import.meta.env.VITE_API_URL}/${url}`, inputs);
            enqueueSnackbar('Información guardada correctamente', { 
                variant: 'success',
                autoHideDuration: 3000,
            });
            onSubmit();
        } catch (error) {
            let errorMessage = 'Error al guardar la información';
            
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
            } else if (error.response?.status === 409) {
                errorMessage = 'El registro ya existe en la base de datos';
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
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (validateInputs()) {
            confirmSubmit();
        }
    };

    const confirmSubmit = () => {
        Swal.fire({
            title: '¿Estás seguro?',
            text: "Confirma que la información sea correcta.",
            icon: 'warning',
            iconColor: '#007BFF',
            showCancelButton: true,
            confirmButtonColor: '#007BFF',
            cancelButtonColor: '#81d4fa',
            confirmButtonText: 'Sí, estoy seguro!',
            cancelButtonText: 'Cancelar',
            customClass: {
                container: 'swal2-container',
                popup: 'swal2-popup'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                acceptSubmit();
            }
        });
    }

    return handleSubmit;
};

export default usePostData;
