-- CreateTable
CREATE TABLE `repartos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fecha` DATE NOT NULL,
    `referencia` VARCHAR(120) NOT NULL,
    `creadorId` INTEGER NOT NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `estado` VARCHAR(12) NOT NULL DEFAULT 'BORRADOR',
    `origen` JSON NOT NULL,
    `mapa` VARCHAR(40) NOT NULL,
    `recorrido` JSON NULL,
    `metodo` VARCHAR(30) NULL,
    `metros` INTEGER NULL,
    `segundos` INTEGER NULL,
    `cantidadPedidos` INTEGER NOT NULL,
    `cantidadParadas` INTEGER NOT NULL,
    `anuladoPor` INTEGER NULL,
    `anuladoEn` DATETIME(3) NULL,

    INDEX `repartos_fecha_id_idx`(`fecha`, `id`),
    INDEX `repartos_estado_fecha_id_idx`(`estado`, `fecha`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `repartosparadas` (
    `id` CHAR(36) NOT NULL,
    `repartoId` INTEGER NOT NULL,
    `clave` VARCHAR(200) NOT NULL,
    `acceso` VARCHAR(50) NOT NULL,
    `punto` JSON NULL,
    `ubicacion` VARCHAR(16) NOT NULL,
    `orden` INTEGER NULL,
    `vial` JSON NULL,

    UNIQUE INDEX `repartosparadas_repartoId_orden_key`(`repartoId`, `orden`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `repartospedidos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `paradaId` CHAR(36) NOT NULL,
    `fila` INTEGER NOT NULL,
    `numero` VARCHAR(80) NOT NULL,
    `cliente` VARCHAR(180) NOT NULL,
    `original` VARCHAR(300) NOT NULL,
    `direccion` VARCHAR(300) NOT NULL,

    INDEX `repartospedidos_paradaId_idx`(`paradaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `domiciliosverificados` (
    `clave` VARCHAR(200) NOT NULL,
    `punto` JSON NOT NULL,
    `revision` INTEGER NOT NULL DEFAULT 1,
    `usuarioId` INTEGER NOT NULL,
    `actualizado` DATETIME(3) NOT NULL,

    PRIMARY KEY (`clave`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `repartos` ADD CONSTRAINT `repartos_creadorId_fkey` FOREIGN KEY (`creadorId`) REFERENCES `usuarios`(`Id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `repartos` ADD CONSTRAINT `repartos_anuladoPor_fkey` FOREIGN KEY (`anuladoPor`) REFERENCES `usuarios`(`Id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `repartosparadas` ADD CONSTRAINT `repartosparadas_repartoId_fkey` FOREIGN KEY (`repartoId`) REFERENCES `repartos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `repartospedidos` ADD CONSTRAINT `repartospedidos_paradaId_fkey` FOREIGN KEY (`paradaId`) REFERENCES `repartosparadas`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `domiciliosverificados` ADD CONSTRAINT `domiciliosverificados_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuarios`(`Id`) ON DELETE RESTRICT ON UPDATE CASCADE;

