import { Request, Response } from "express";
import { TipoEquipo } from "../models/tipoEquipoModel";
import { Subsede } from "../models/subsedeModel";
import { Dependencia } from "../models/dependenciaModel";
import { Ambiente } from "../models/ambienteModel";
import { Estado } from "../models/estadoModel";
import { Sede } from "../models/sedeModel";
import { Equipo } from "../models/equipoModel";
import { CuentaDante } from "../models/cuentaDanteModel";
import { DeepPartial } from "typeorm";
import { validate } from "class-validator";
import { EquipoRow } from "../interfaces/equipo.interface";
import { excelDateToDate } from '../helpers/dateConverterHelper';
import * as XLSX from 'xlsx';
import { In } from 'typeorm';


class EquiposController{
    constructor(){
    }

    async agregarEquipo(req: Request, res: Response) {
        try {
            const {
                serial,
                marca,
                referencia,
                fechaCompra,
                placaSena,
                cuentaDante,
                tipoEquipo,
                estado,
                imagenUrl,
                chequeos,
                sede,
                subsede,
                dependencia,
                ambiente,
                mantenimientos
                    ,macWifi,
                    macEthernet
            } = req.body;
    
            //Verificación de equipo con el mismo serial
            const equipoExistente = await Equipo.findOneBy({ serial });
            if (equipoExistente) {
                return res.status(400).json({ error: 'Este Equipo ya está registrado' });
            }
    
            //Verificación de existencia de cuentadante
            const cuentaDanteRegistro = await CuentaDante.findOneBy({ documento: cuentaDante });
                    // Buscar objetos por ID
                    const tipoEquipoObj = tipoEquipo ? await TipoEquipo.findOneBy({ id: tipoEquipo }) : undefined;
                    const subsedeObj = subsede ? await Subsede.findOneBy({ idSubsede: subsede }) : undefined;
                    const dependenciaObj = dependencia ? await Dependencia.findOneBy({ idDependencia: dependencia }) : undefined;
                    const ambienteObj = ambiente ? await Ambiente.findOneBy({ idAmbiente: ambiente }) : undefined;
                    const estadoObj = estado ? await Estado.findOneBy({ idEstado: estado }) : undefined;
                    const sedeObj = sede ? await Sede.findOneBy({ idSede: sede }) : undefined;
            if (!cuentaDanteRegistro) {
                throw new Error('Cuentadante no encontrado');
            }
    
            //Nueva instancia de equipo
            const equipo = new Equipo();
            equipo.serial = serial;
            equipo.marca = marca;
            equipo.referencia = referencia;
            equipo.fechaCompra = fechaCompra;
            equipo.placaSena = placaSena;
            equipo.cuentaDante = cuentaDanteRegistro;
        equipo.imagenUrl = imagenUrl;
        equipo.chequeos = chequeos;
        equipo.mantenimientos = mantenimientos;
            if (tipoEquipoObj) equipo.tipoEquipo = tipoEquipoObj;
            if (estadoObj) equipo.estado = estadoObj;
            if (sedeObj) equipo.sede = sedeObj;
            if (subsedeObj) equipo.subsede = subsedeObj;
            if (dependenciaObj) equipo.dependencia = dependenciaObj;
            if (ambienteObj) equipo.ambiente = ambienteObj;
        equipo.macWifi = macWifi;
        equipo.macEthernet = macEthernet;
    
            const registro = await Equipo.save(equipo);
            res.status(201).json(registro);
        } catch (err) {
            if (err instanceof Error) {
                res.status(500).send(err.message);
            }
        }
    }

    //Listado de equipos
        async listarEquipos(req: Request, res: Response){
            try {
                const data = await Equipo.find({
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

                res.status(200).json(data)
            } catch (err) {
                if(err instanceof Error)
                res.status(500).send(err.message);
            }
        }

    //Obtener equipo específcio
    async obtenerEquipoPorSerial(req: Request, res: Response){
        const { serial } = req.params;
        try {
            const registro = await Equipo.findOne({where: {
                serial: serial}, 
                relations: {cuentaDante: true, tipoEquipo: true, subsede: true}
            });
    
            if(!registro){
                throw new Error('Equipo no encontrado')
            }
            res.status(200).json(registro);
        } catch (err){
            if(err instanceof Error)
            res.status(500).send(err.message);
        }
    }

    //Método para actualizar equipos
    async modificarEquipo(req: Request, res: Response) {
        const { serial } = req.params;
        const { cuentaDante, chequeos, mantenimientos, estados, ...otherFields } = req.body;

        try {
            const equipo = await Equipo.findOne({ where: { serial: serial }, relations: ['cuentaDante', 'tipoEquipo', 'chequeos', 'mantenimientos'] });

            if (!equipo) {
            throw new Error('Equipo no encontrado');
            }

            // Asigna los nuevos valores a las propiedades del equipo
            const equipoModificado: DeepPartial<Equipo> = {
                ...equipo,
                ...otherFields,
                cuentaDante,
                chequeos,
                mantenimientos,
                estados
                                    ,macWifi: req.body.macWifi,
                                    macEthernet: req.body.macEthernet
              };
              

            // Guarda los cambios en la base de datos
            await Equipo.save(equipoModificado);

            const registroActualizado = await Equipo.findOne({
                where: { serial: serial },
                relations: ['cuentaDante', 'tipoEquipo', 'chequeos', 'mantenimientos']
            });

            res.status(200).json(registroActualizado);
        } catch (err) {
            if (err instanceof Error) {
                res.status(500).send(err.message);
            }
        }
    }
    
    async  importarEquipos(req: Request, res: Response) {
        try {
            const file = req.file?.buffer;
            if (!file) {
                return res.status(400).json({ message: 'No se subió ningún archivo' });
            }
            // Leer el archivo como buffer
            const workbook = XLSX.read(file, { type: 'buffer' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            // Convertir los datos del worksheet a un array de objetos
            const data: EquipoRow[] = XLSX.utils.sheet_to_json(worksheet);

            // Validación de duplicados en el archivo
            const serialSet = new Set<string>();
            const placaSenaSet = new Set<string>();
            const errores: { fila: number, columna: string, mensaje: string }[] = [];

            data.forEach((item, idx) => {
                if (item.serial) {
                    if (serialSet.has(item.serial)) {
                        errores.push({ fila: idx + 2, columna: 'serial', mensaje: `Serial duplicado en archivo: ${item.serial}` });
                    } else {
                        serialSet.add(item.serial);
                    }
                } else {
                    errores.push({ fila: idx + 2, columna: 'serial', mensaje: 'Serial es requerido' });
                }
                // placaSena es opcional, pero si existe debe ser única
                if (item.placaSena) {
                    if (placaSenaSet.has(item.placaSena)) {
                        errores.push({ fila: idx + 2, columna: 'placaSena', mensaje: `PlacaSena duplicada en archivo: ${item.placaSena}` });
                    } else {
                        placaSenaSet.add(item.placaSena);
                    }
                }
            });

            // Validación de duplicados en la base de datos
            const seriales = data.map(item => item.serial).filter(Boolean);
            const placas = data.map(item => item.placaSena).filter(Boolean);
            const equiposDB = await Equipo.find({
                where: [
                    ...(seriales.length ? [{ serial: In(seriales) }] : []),
                    ...(placas.length ? [{ placaSena: In(placas) }] : [])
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
            const equipos: Equipo[] = await Promise.all(
                data.map(async (item) => {
                    console.log('ITEM IMPORTADO:', item);
                    // Depuración de marca
                    if (!('marca' in item)) {
                        console.warn(`ADVERTENCIA: El campo 'marca' no existe en el item con serial: ${(item as any).serial}`);
                    } else if (!item.marca) {
                        console.warn(`ADVERTENCIA: El campo 'marca' está vacío en el item con serial: ${item.serial}`);
                    } else {
                        console.log('Asignando marca:', item.marca);
                    }
                    let fechaCompra: Date;
                    if (typeof item.fechaCompra === 'number') {
                        fechaCompra = excelDateToDate(item.fechaCompra);
                    } else {
                        fechaCompra = new Date(item.fechaCompra);
                    }

                    // Buscar entidades relacionadas por código, excepto ambiente que será por id
                    const tipoEquipoObj = item.tipoEquipo ? await TipoEquipo.findOne({ where: { id: Number(item.tipoEquipo) } }) : undefined;
                    const subsedeObj = item.subsede ? await Subsede.findOne({ where: { codigo: String(item.subsede) } }) : undefined;
                    const dependenciaObj = item.dependencia ? await Dependencia.findOne({ where: { idDependencia: Number(item.dependencia) } }) : undefined;
                    const ambienteObj = item.ambiente ? await Ambiente.findOne({ where: { idAmbiente: Number(item.ambiente) } }) : undefined;

                    const equipo = new Equipo();
                    equipo.serial = item.serial;
                    // Eliminado campo codigo, ya no se asigna
                    equipo.marca = item.marca ? item.marca : "SIN MARCA"; // Valor por defecto si no viene en el archivo
                    if (!equipo.marca) {
                        console.error(`ERROR: El campo 'marca' sigue vacío para el serial: ${item.serial}`);
                    }
                    equipo.referencia = item.referencia;
                    equipo.fechaCompra = fechaCompra;
                    equipo.placaSena = item.placaSena;
                    if (tipoEquipoObj) equipo.tipoEquipo = tipoEquipoObj;
                    if (item.cuentaDante) equipo.cuentaDante = item.cuentaDante;
                    if (item.sede) equipo.sede = item.sede;
                    if (subsedeObj) equipo.subsede = subsedeObj;
                    if (dependenciaObj) equipo.dependencia = dependenciaObj;
                    if (ambienteObj) equipo.ambiente = ambienteObj;
                    if (item.imagenUrl) equipo.imagenUrl = item.imagenUrl;
                    if (item.macWifi) equipo.macWifi = item.macWifi;
                    if (item.macEthernet) equipo.macEthernet = item.macEthernet;
                    return equipo;
                        // console.log('Equipo a guardar:', equipo);
                })
            );
            await Equipo.save(equipos);
            res.json({ message: 'Datos importados correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al importar datos' });
        }
    }

    async generarDatosCvEspecifico(req: Request, res: Response) { 
        const { serial } = req.params;
    
        try {
            const equipo = await Equipo.findOne({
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
                chequeos: mantenimiento.chequeos.filter(chequeo => 
                    equipo.chequeos.some(eqChequeo => eqChequeo.idChequeo === chequeo.idChequeo)
                )
            }));
    
            // Devolvemos la información completa del equipo y sus mantenimientos con chequeos, incluyendo MACs
            // Mapear chequeos para incluir responsable y fecha completos
            const chequeosConResponsable = (equipo.chequeos || []).map(chequeo => ({
                ...chequeo,
                responsable: chequeo.responsable ? {
                    nombre: chequeo.responsable.nombre,
                    documento: chequeo.responsable.documento,
                    correo: chequeo.responsable.correo
                } : null,
                fecha: chequeo.fecha || null
            }));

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
        } catch (err) {
            if (err instanceof Error) {
                console.error("Error al generar datos específicos:", err);
                res.status(500).send(err.message);
            }
        }
    }
    
}

export default new EquiposController();