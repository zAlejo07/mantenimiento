-- Script para corregir el tipo de dato de cuentadante_documento
-- El problema: INT no puede almacenar valores como 95030000056
-- Solución: Cambiar a BIGINT

USE `railway`;

-- Primero, eliminar la clave foránea
ALTER TABLE `equipos` 
DROP FOREIGN KEY `FK_4dda5f6ce77f10ae229ae5a88b9`;

-- Cambiar el tipo de dato de la columna en la tabla cuentadantes
ALTER TABLE `cuentadantes` 
MODIFY COLUMN `documento` BIGINT NOT NULL;

-- Cambiar el tipo de dato de la columna en la tabla equipos
ALTER TABLE `equipos` 
MODIFY COLUMN `cuentadante_documento` BIGINT NULL DEFAULT NULL;

-- Recrear la clave foránea
ALTER TABLE `equipos` 
ADD CONSTRAINT `FK_4dda5f6ce77f10ae229ae5a88b9`
    FOREIGN KEY (`cuentadante_documento`)
    REFERENCES `cuentadantes` (`documento`);
