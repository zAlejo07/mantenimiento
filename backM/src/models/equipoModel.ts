import { BaseEntity, Column, CreateDateColumn, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryColumn, UpdateDateColumn, PrimaryGeneratedColumn } from "typeorm";
import { Length } from "class-validator";
import { TipoEquipo } from "./tipoEquipoModel";
import { CuentaDante } from "./cuentaDanteModel";
import { Estado } from "./estadoModel";
import { Chequeo } from "./chequeoModel";
import { Mantenimiento } from "./mantenimientoModel";
import { Sede } from "./sedeModel";
import { Subsede } from "./subsedeModel";
import { Dependencia } from "./dependenciaModel";
import { Ambiente } from "./ambienteModel";

@Entity('equipos')
export class Equipo extends BaseEntity {

    // ...existing code...

    // Eliminado campo codigo
    @Column("varchar", { length: 20 })
    @Length(2, 20, { message: "La marca debe tener entre 2 y 20 caracteres" })
    marca: string;
    @Column("varchar", { length: 100 })
    @Length(4, 50, { message: "La referencia debe tener entre 4 y 20 caracteres" })
    referencia: string;

    @Column('date', { name: 'fecha_compra' })
    fechaCompra: Date;

    @Column("varchar", { length: 30, name:'placa_sena', nullable: true })
    @Length(6, 20, { message: "La placa debe tener entre 4 y 20 caracteres" })
    placaSena?: string;

    @Column("varchar", { name: 'imagen_url' })
    imagenUrl: string;

        @Column("varchar", { length: 50, name: 'mac_wifi', nullable: true })
        macWifi?: string;

        @Column("varchar", { length: 50, name: 'mac_ethernet', nullable: true })
        macEthernet?: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @ManyToOne(() => TipoEquipo, (tipoEquipo) => tipoEquipo.equipos)
    @JoinColumn({name: 'tipo_id' })
    tipoEquipo: TipoEquipo;

    @ManyToOne(() => CuentaDante, (cuentadante) => cuentadante.equipos)
    @JoinColumn({name: 'cuentadante_documento' })
    cuentaDante: CuentaDante;

    @ManyToOne(() => Estado, (estado) => estado.equipo)
    @JoinColumn({name: 'estado_id' })
    estado: Estado;

    @OneToMany(() => Chequeo, (chequeo) => chequeo.equipo)
    chequeos: Chequeo[];

    @ManyToOne(() => Sede, (sede) => sede.equipos)
    @JoinColumn({name: 'sede_id'})
    sede: Sede;

    @PrimaryColumn({ type: "varchar", length: 255, name: 'serial' })
    @Length(4, 50, { message: "El serial debe tener entre 4 y 50 caracteres" })
    serial: string;

    @ManyToOne(() => Subsede, (subsede) => subsede.equipos)
    @JoinColumn({ name: 'subsede_id' })
    subsede: Subsede;

    @ManyToOne(() => Dependencia, (dependencia) => dependencia.equipos)
    @JoinColumn({ name: 'dependencia_id' })
    dependencia: Dependencia;

    @ManyToOne(() => Ambiente, (ambiente) => ambiente.equipos)
    @JoinColumn({ name: 'ambiente_id' })
    ambiente: Ambiente;

    @ManyToMany(() => Mantenimiento, mantenimiento => mantenimiento.equipos)
    @JoinTable({
        name: 'mantenimientos_equipos',
        joinColumn: { name: 'equipo_serial', referencedColumnName: 'serial' },
        inverseJoinColumn: { name: 'mantenimiento_id', referencedColumnName: 'idMantenimiento' }
    })
    mantenimientos: Mantenimiento[];

    constructor(partial?: Partial<Equipo>) {
        super();
        Object.assign(this, partial);
    }
}