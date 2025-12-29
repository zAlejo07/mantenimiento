-- Script para eliminar la columna 'codigo' de la tabla dependencias

USE `railway`;

-- Eliminar la columna codigo de la tabla dependencias
ALTER TABLE `dependencias` DROP COLUMN `codigo`;
