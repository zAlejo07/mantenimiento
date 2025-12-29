"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
const tipoEquipoModel_1 = require("../models/tipoEquipoModel");
const subsedeModel_1 = require("../models/subsedeModel");
const dependenciaModel_1 = require("../models/dependenciaModel");
const ambienteModel_1 = require("../models/ambienteModel");
const estadoModel_1 = require("../models/estadoModel");
const sedeModel_1 = require("../models/sedeModel");
const equipoModel_1 = require("../models/equipoModel");
const cuentaDanteModel_1 = require("../models/cuentaDanteModel");
const dateConverterHelper_1 = require("../helpers/dateConverterHelper");
const XLSX = __importStar(require("xlsx"));
const typeorm_1 = require("typeorm");
class EquiposController {
    constructor() {
    }
    agregarEquipo(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { serial, marca, referencia, fechaCompra, placaSena, cuentaDante, tipoEquipo, estado, imagenUrl, chequeos, sede, subsede, dependencia, ambiente, mantenimientos, macWifi, macEthernet } = req.body;
                //Verificación de equipo con el mismo serial
                const equipoExistente = yield equipoModel_1.Equipo.findOneBy({ serial });
                if (equipoExistente) {
                    return res.status(400).json({ error: 'Este Equipo ya está registrado' });
                }
                //Verificación de existencia de cuentadante
                const cuentaDanteRegistro = yield cuentaDanteModel_1.CuentaDante.findOneBy({ documento: cuentaDante });
                // Buscar objetos por ID
                const tipoEquipoObj = tipoEquipo ? yield tipoEquipoModel_1.TipoEquipo.findOneBy({ id: tipoEquipo }) : undefined;
                const subsedeObj = subsede ? yield subsedeModel_1.Subsede.findOneBy({ idSubsede: subsede }) : undefined;
                const dependenciaObj = dependencia ? yield dependenciaModel_1.Dependencia.findOneBy({ idDependencia: dependencia }) : undefined;
                const ambienteObj = ambiente ? yield ambienteModel_1.Ambiente.findOneBy({ idAmbiente: ambiente }) : undefined;
                const estadoObj = estado ? yield estadoModel_1.Estado.findOneBy({ idEstado: estado }) : undefined;
                const sedeObj = sede ? yield sedeModel_1.Sede.findOneBy({ idSede: sede }) : undefined;
                if (!cuentaDanteRegistro) {
                    throw new Error('Cuentadante no encontrado');
                }
                //Nueva instancia de equipo
                const equipo = new equipoModel_1.Equipo();
                equipo.serial = serial;
                equipo.marca = marca;
                equipo.referencia = referencia;
                equipo.fechaCompra = fechaCompra;
                equipo.placaSena = placaSena;
                equipo.cuentaDante = cuentaDanteRegistro;
                equipo.imagenUrl = imagenUrl;
                equipo.chequeos = chequeos;
                equipo.mantenimientos = mantenimientos;
                if (tipoEquipoObj)
                    equipo.tipoEquipo = tipoEquipoObj;
                if (estadoObj)
                    equipo.estado = estadoObj;
                if (sedeObj)
                    equipo.sede = sedeObj;
                if (subsedeObj)
                    equipo.subsede = subsedeObj;
                if (dependenciaObj)
                    equipo.dependencia = dependenciaObj;
                if (ambienteObj)
                    equipo.ambiente = ambienteObj;
                equipo.macWifi = macWifi;
                equipo.macEthernet = macEthernet;
                const registro = yield equipoModel_1.Equipo.save(equipo);
                res.status(201).json(registro);
            }
            catch (err) {
                if (err instanceof Error) {
                    res.status(500).send(err.message);
                }
            }
        });
    }
    //Listado de equipos
    listarEquipos(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const data = yield equipoModel_1.Equipo.find({
                    relations: {
                        cuentaDante: true,
                        tipoEquipo: true,
                        estado: true,
                        subsede: true,
                        mantenimientos: true,
                        dependencia: true,
                        ambiente: {
                            dependencia: true
                        },
                        chequeos: true
                    }
                });
                res.status(200).json(data);
            }
            catch (err) {
                if (err instanceof Error)
                    res.status(500).send(err.message);
            }
        });
    }
    //Obtener equipo específcio
    obtenerEquipoPorSerial(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { serial } = req.params;
            try {
                const registro = yield equipoModel_1.Equipo.findOne({ where: {
                        serial: serial
                    },
                    relations: { cuentaDante: true, tipoEquipo: true, subsede: true }
                });
                if (!registro) {
                    throw new Error('Equipo no encontrado');
                }
                res.status(200).json(registro);
            }
            catch (err) {
                if (err instanceof Error)
                    res.status(500).send(err.message);
            }
        });
    }
    //Método para actualizar equipos
    modificarEquipo(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { serial } = req.params;
            const _a = req.body, { cuentaDante, chequeos, mantenimientos, estados } = _a, otherFields = __rest(_a, ["cuentaDante", "chequeos", "mantenimientos", "estados"]);
            try {
                const equipo = yield equipoModel_1.Equipo.findOne({ where: { serial: serial }, relations: ['cuentaDante', 'tipoEquipo', 'chequeos', 'mantenimientos'] });
                if (!equipo) {
                    throw new Error('Equipo no encontrado');
                }
                // Asigna los nuevos valores a las propiedades del equipo
                const equipoModificado = Object.assign(Object.assign(Object.assign({}, equipo), otherFields), { cuentaDante,
                    chequeos,
                    mantenimientos,
                    estados, macWifi: req.body.macWifi, macEthernet: req.body.macEthernet });
                // Guarda los cambios en la base de datos
                yield equipoModel_1.Equipo.save(equipoModificado);
                const registroActualizado = yield equipoModel_1.Equipo.findOne({
                    where: { serial: serial },
                    relations: ['cuentaDante', 'tipoEquipo', 'chequeos', 'mantenimientos']
                });
                res.status(200).json(registroActualizado);
            }
            catch (err) {
                if (err instanceof Error) {
                    res.status(500).send(err.message);
                }
            }
        });
    }
    importarEquipos(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const file = (_a = req.file) === null || _a === void 0 ? void 0 : _a.buffer;
                if (!file) {
                    return res.status(400).json({ message: 'No se subió ningún archivo' });
                }
                // Leer el archivo como buffer
                const workbook = XLSX.read(file, { type: 'buffer' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                // Convertir los datos del worksheet a un array de objetos
                const data = XLSX.utils.sheet_to_json(worksheet);
                // Validación de duplicados en el archivo
                const serialSet = new Set();
                const placaSenaSet = new Set();
                const errores = [];
                data.forEach((item, idx) => {
                    if (item.serial) {
                        if (serialSet.has(item.serial)) {
                            errores.push({ fila: idx + 2, columna: 'serial', mensaje: `Serial duplicado en archivo: ${item.serial}` });
                        }
                        else {
                            serialSet.add(item.serial);
                        }
                    }
                    else {
                        errores.push({ fila: idx + 2, columna: 'serial', mensaje: 'Serial es requerido' });
                    }
                    // placaSena es opcional, pero si existe debe ser única
                    if (item.placaSena) {
                        if (placaSenaSet.has(item.placaSena)) {
                            errores.push({ fila: idx + 2, columna: 'placaSena', mensaje: `PlacaSena duplicada en archivo: ${item.placaSena}` });
                        }
                        else {
                            placaSenaSet.add(item.placaSena);
                        }
                    }
                });
                // Validación de duplicados en la base de datos
                const seriales = data.map(item => item.serial).filter(Boolean);
                const placas = data.map(item => item.placaSena).filter(Boolean);
                const equiposDB = yield equipoModel_1.Equipo.find({
                    where: [
                        ...(seriales.length ? [{ serial: (0, typeorm_1.In)(seriales) }] : []),
                        ...(placas.length ? [{ placaSena: (0, typeorm_1.In)(placas) }] : [])
                    ]
                });
                equiposDB.forEach(eq => {
                    if (seriales.includes(eq.serial)) {
                        const idx = data.findIndex(item => item.serial === eq.serial);
                        errores.push({ fila: idx + 2, columna: 'serial', mensaje: `Serial ya existe en BD: ${eq.serial}` });
                    }
                    // Solo valida placaSena si existe en el equipo y en la lista de placas
                    if (eq.placaSena && placas.includes(eq.placaSena)) {
                        const idx = data.findIndex(item => item.placaSena === eq.placaSena);
                        errores.push({ fila: idx + 2, columna: 'placaSena', mensaje: `PlacaSena ya existe en BD: ${eq.placaSena}` });
                    }
                });
                if (errores.length > 0) {
                    return res.status(400).json({ errores });
                }
                // Si no hay errores, procesar y guardar
                const equipos = yield Promise.all(data.map((item) => __awaiter(this, void 0, void 0, function* () {
                    console.log('ITEM IMPORTADO:', item);
                    // Depuración de marca
                    if (!('marca' in item)) {
                        console.warn(`ADVERTENCIA: El campo 'marca' no existe en el item con serial: ${item.serial}`);
                    }
                    else if (!item.marca) {
                        console.warn(`ADVERTENCIA: El campo 'marca' está vacío en el item con serial: ${item.serial}`);
                    }
                    else {
                        console.log('Asignando marca:', item.marca);
                    }
                    let fechaCompra;
                    if (typeof item.fechaCompra === 'number') {
                        fechaCompra = (0, dateConverterHelper_1.excelDateToDate)(item.fechaCompra);
                    }
                    else {
                        fechaCompra = new Date(item.fechaCompra);
                    }
                    // Buscar entidades relacionadas por código, excepto ambiente que será por id
                    const tipoEquipoObj = item.tipoEquipo ? yield tipoEquipoModel_1.TipoEquipo.findOne({ where: { id: Number(item.tipoEquipo) } }) : undefined;
                    const subsedeObj = item.subsede ? yield subsedeModel_1.Subsede.findOne({ where: { codigo: String(item.subsede) } }) : undefined;
                    const dependenciaObj = item.dependencia ? yield dependenciaModel_1.Dependencia.findOne({ where: { idDependencia: Number(item.dependencia) } }) : undefined;
                    const ambienteObj = item.ambiente ? yield ambienteModel_1.Ambiente.findOne({ where: { idAmbiente: Number(item.ambiente) } }) : undefined;
                    const equipo = new equipoModel_1.Equipo();
                    equipo.serial = item.serial;
                    // Eliminado campo codigo, ya no se asigna
                    equipo.marca = item.marca ? item.marca : "SIN MARCA"; // Valor por defecto si no viene en el archivo
                    if (!equipo.marca) {
                        console.error(`ERROR: El campo 'marca' sigue vacío para el serial: ${item.serial}`);
                    }
                    equipo.referencia = item.referencia;
                    equipo.fechaCompra = fechaCompra;
                    equipo.placaSena = item.placaSena;
                    if (tipoEquipoObj)
                        equipo.tipoEquipo = tipoEquipoObj;
                    if (item.cuentaDante)
                        equipo.cuentaDante = item.cuentaDante;
                    if (item.sede)
                        equipo.sede = item.sede;
                    if (subsedeObj)
                        equipo.subsede = subsedeObj;
                    if (dependenciaObj)
                        equipo.dependencia = dependenciaObj;
                    if (ambienteObj)
                        equipo.ambiente = ambienteObj;
                    if (item.imagenUrl)
                        equipo.imagenUrl = item.imagenUrl;
                    if (item.macWifi)
                        equipo.macWifi = item.macWifi;
                    if (item.macEthernet)
                        equipo.macEthernet = item.macEthernet;
                    return equipo;
                    // console.log('Equipo a guardar:', equipo);
                })));
                yield equipoModel_1.Equipo.save(equipos);
                res.json({ message: 'Datos importados correctamente' });
            }
            catch (error) {
                console.error(error);
                res.status(500).json({ error: 'Error al importar datos' });
            }
        });
    }
    generarDatosCvEspecifico(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { serial } = req.params;
            try {
                const equipo = yield equipoModel_1.Equipo.findOne({
                    where: { serial: serial },
                    relations: [
                        'cuentaDante',
                        'mantenimientos',
                        'mantenimientos.usuario',
                        'mantenimientos.chequeos',
                        'chequeos',
                        'chequeos.mantenimiento',
                        'chequeos.responsable',
                        'subsede',
                        'dependencia',
                        'ambiente',
                        'tipoEquipo'
                    ]
                });
                if (!equipo) {
                    return res.status(404).json({ message: "Equipo no encontrado" });
                }
                // Filtramos los chequeos de los mantenimientos solo para el equipo específico
                const mantenimientosConChequeos = equipo.mantenimientos.map(mantenimiento => ({
                    mantenimientoId: mantenimiento.idMantenimiento,
                    fechaUltimoMantenimiento: mantenimiento.fechaUltimoMantenimiento,
                    tipoMantenimiento: mantenimiento.tipoMantenimiento,
                    usuario: mantenimiento.usuario,
                    chequeos: mantenimiento.chequeos.filter(chequeo => equipo.chequeos.some(eqChequeo => eqChequeo.idChequeo === chequeo.idChequeo))
                }));
                // Devolvemos la información completa del equipo y sus mantenimientos con chequeos, incluyendo MACs
                // Mapear chequeos para incluir responsable y fecha completos
                const chequeosConResponsable = (equipo.chequeos || []).map(chequeo => (Object.assign(Object.assign({}, chequeo), { responsable: chequeo.responsable ? {
                        nombre: chequeo.responsable.nombre,
                        documento: chequeo.responsable.documento,
                        correo: chequeo.responsable.correo
                    } : null, fecha: chequeo.fecha || null })));
                res.status(200).json({
                    equipo: {
                        serial: equipo.serial || '',
                        marca: equipo.marca || '',
                        referencia: equipo.referencia || '',
                        fechaCompra: equipo.fechaCompra || '',
                        placaSena: equipo.placaSena || '',
                        imagenUrl: equipo.imagenUrl || '',
                        macWifi: equipo.macWifi || '',
                        macEthernet: equipo.macEthernet || '',
                        tipoEquipo: equipo.tipoEquipo || { nombre: '' },
                        cuentaDante: equipo.cuentaDante || { nombre: '', documento: '' },
                        subsede: equipo.subsede || { nombre: '' },
                        dependencia: equipo.dependencia || { nombre: '' },
                        ambiente: equipo.ambiente || { nombre: '' },
                        chequeos: chequeosConResponsable,
                        mantenimientos: equipo.mantenimientos || []
                    },
                    mantenimientos: mantenimientosConChequeos
                });
            }
            catch (err) {
                if (err instanceof Error) {
                    console.error("Error al generar datos específicos:", err);
                    res.status(500).send(err.message);
                }
            }
        });
    }
}
exports.default = new EquiposController();
