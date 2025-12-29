"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChequeosController = void 0;
const chequeoModel_1 = require("../models/chequeoModel");
const equipoModel_1 = require("../models/equipoModel");
const mantenimientoModel_1 = require("../models/mantenimientoModel");
const usuarioModel_1 = require("../models/usuarioModel");
class ChequeosController {
    constructor() {
    }
    addOrUpdateChequeo(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { equipoSerial, mantenimientoId, descripcion, observaciones, linkEvidencia, estado } = req.body;
            // Suponiendo que el middleware de autenticación agrega el usuario a req.user
            const usuarioActual = req.user;
            try {
                // SIEMPRE crear un nuevo chequeo, nunca sobrescribir
                // Buscar usuario real (el token solo trae payload: documento, etc.)
                let usuarioEntidad = null;
                if (usuarioActual === null || usuarioActual === void 0 ? void 0 : usuarioActual.documento) {
                    usuarioEntidad = yield usuarioModel_1.Usuario.findOne({ where: { documento: usuarioActual.documento } });
                }
                const equipo = yield equipoModel_1.Equipo.findOne({ where: { serial: equipoSerial } });
                const mantenimiento = yield mantenimientoModel_1.Mantenimiento.findOne({ where: { idMantenimiento: mantenimientoId } });
                if (!equipo || !mantenimiento) {
                    return res.status(404).json({ message: 'Equipo o Mantenimiento no encontrado' });
                }
                //Creamos nueva instancia de chequeo
                const chequeo = new chequeoModel_1.Chequeo();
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
                yield chequeo.save();
                res.status(200).json({ message: 'Chequeo guardado correctamente', chequeo });
            }
            catch (error) {
                console.error('Error al guardar el chequeo:', error);
                res.status(500).json({ message: 'Error al guardar el chequeo' });
            }
        });
    }
    ;
    //Método para obtener chequeos de un mantenimiento específico
    getChequeosByMantenimiento(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { mantenimientoId } = req.params;
            try {
                const chequeos = yield chequeoModel_1.Chequeo.find({
                    where: { mantenimiento: { idMantenimiento: Number(mantenimientoId) } },
                    relations: ['equipo', 'mantenimiento']
                });
                // Retornar array vacío en lugar de error 404 si no hay chequeos
                res.status(200).json(chequeos);
            }
            catch (error) {
                console.error('Error al obtener los chequeos:', error);
                res.status(500).json({ message: 'Error al obtener los chequeos' });
            }
        });
    }
    ;
}
exports.ChequeosController = ChequeosController;
exports.default = new ChequeosController();
