import { Request, Response } from "express";

// Extiende Request para incluir el usuario autenticado
interface AuthenticatedRequest extends Request {
    user?: any; // Puedes tipar mejor si tienes el modelo de usuario
}
import { Chequeo } from '../models/chequeoModel';
import { Equipo } from '../models/equipoModel';
import { Mantenimiento } from '../models/mantenimientoModel';
import { Usuario } from '../models/usuarioModel';


export class ChequeosController{
    constructor(){

    }

    async addOrUpdateChequeo(req: Request, res: Response){
    const { equipoSerial, mantenimientoId, descripcion, observaciones, linkEvidencia, estado } = req.body;
    // Suponiendo que el middleware de autenticación agrega el usuario a req.user
    const usuarioActual = (req as AuthenticatedRequest).user;
    
        try {
            // SIEMPRE crear un nuevo chequeo, nunca sobrescribir
            // Buscar usuario real (el token solo trae payload: documento, etc.)
            let usuarioEntidad: Usuario | null = null;
            if (usuarioActual?.documento) {
                usuarioEntidad = await Usuario.findOne({ where: { documento: usuarioActual.documento } });
            }
            const equipo = await Equipo.findOne({ where: { serial: equipoSerial } });
            const mantenimiento = await Mantenimiento.findOne({ where: { idMantenimiento: mantenimientoId } });

            if (!equipo || !mantenimiento) {
                return res.status(404).json({ message: 'Equipo o Mantenimiento no encontrado' });
            }

            //Creamos nueva instancia de chequeo
            const chequeo = new Chequeo();
            chequeo.descripcion = descripcion;
            chequeo.observaciones = observaciones;
            chequeo.linkEvidencia = linkEvidencia;
            chequeo.estado = estado;
            chequeo.equipo = equipo;
            chequeo.mantenimiento = mantenimiento;
            if (usuarioEntidad) {
                chequeo.responsable = usuarioEntidad;
            }
            chequeo.fecha = new Date();

            //Guardamos el chequeo en la base de datos
            await chequeo.save();

            res.status(200).json({ message: 'Chequeo guardado correctamente', chequeo });
        }catch (error) {
            console.error('Error al guardar el chequeo:', error);
            res.status(500).json({ message: 'Error al guardar el chequeo' });
        }
    };

    //Método para obtener chequeos de un mantenimiento específico
    async getChequeosByMantenimiento(req: Request, res: Response) {
        const { mantenimientoId } = req.params;
    
        try {
            const chequeos = await Chequeo.find({
                where: { mantenimiento: { idMantenimiento: Number(mantenimientoId) } },
                relations: ['equipo', 'mantenimiento']
            });
    
            // Retornar array vacío en lugar de error 404 si no hay chequeos
            res.status(200).json(chequeos);
        } catch (error) {
            console.error('Error al obtener los chequeos:', error);
            res.status(500).json({ message: 'Error al obtener los chequeos' });
        }
    };
}

export default new ChequeosController();
