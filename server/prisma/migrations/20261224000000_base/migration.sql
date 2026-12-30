-- CreateTable
CREATE TABLE `modulos` (
    `Id` INTEGER NOT NULL AUTO_INCREMENT,
    `Nombre` VARCHAR(100) NOT NULL,

    INDEX `modulos_Nombre_idx`(`Nombre`),
    PRIMARY KEY (`Id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `modulosfunciones` (
    `Id` INTEGER NOT NULL AUTO_INCREMENT,
    `IdModulo` INTEGER NOT NULL,
    `Nombre` VARCHAR(100) NOT NULL,
    `Codigo` VARCHAR(50) NOT NULL,
    `Orden` INTEGER NOT NULL,

    INDEX `modulosfunciones_IdModulo_idx`(`IdModulo`),
    INDEX `modulosfunciones_Nombre_idx`(`Nombre`),
    UNIQUE INDEX `modulosfunciones_Codigo_key`(`Codigo`),
    PRIMARY KEY (`Id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `roles` (
    `Id` INTEGER NOT NULL AUTO_INCREMENT,
    `Nombre` VARCHAR(100) NOT NULL,

    INDEX `roles_Nombre_idx`(`Nombre`),
    PRIMARY KEY (`Id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rolesfunciones` (
    `Id` INTEGER NOT NULL AUTO_INCREMENT,
    `IdRol` INTEGER NOT NULL,
    `IdFuncion` INTEGER NOT NULL,

    INDEX `rolesfunciones_IdFuncion_idx`(`IdFuncion`),
    UNIQUE INDEX `rolesfunciones_IdRol_IdFuncion_key`(`IdRol`, `IdFuncion`),
    PRIMARY KEY (`Id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuariosestados` (
    `Id` INTEGER NOT NULL AUTO_INCREMENT,
    `Nombre` TEXT NOT NULL,

    INDEX `usuariosestados_Nombre_idx`(`Nombre`(100)),
    PRIMARY KEY (`Id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuarios` (
    `Id` INTEGER NOT NULL AUTO_INCREMENT,
    `Nombre` TEXT NOT NULL,
    `Usuario` VARCHAR(100) NOT NULL,
    `Email` VARCHAR(150) NULL,
    `Clave` TEXT NOT NULL,
    `IdRol` INTEGER NOT NULL,
    `IdEstado` INTEGER NOT NULL,

    UNIQUE INDEX `usuarios_Usuario_key`(`Usuario`),
    INDEX `usuarios_IdRol_idx`(`IdRol`),
    INDEX `usuarios_IdEstado_idx`(`IdEstado`),
    INDEX `usuarios_Nombre_idx`(`Nombre`(100)),
    PRIMARY KEY (`Id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuarios_recuperacion_clave` (
    `Id` INTEGER NOT NULL AUTO_INCREMENT,
    `Token` VARCHAR(64) NOT NULL,
    `IdUsuario` INTEGER NOT NULL,
    `ExpiraEn` DATETIME NOT NULL,
    `Usado` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `usuarios_recuperacion_clave_Token_key`(`Token`),
    INDEX `usuarios_recuperacion_clave_IdUsuario_Usado_ExpiraEn_idx`(`IdUsuario`, `Usado`, `ExpiraEn`),
    PRIMARY KEY (`Id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `vistas` (
    `Id` INTEGER NOT NULL AUTO_INCREMENT,
    `Nombre` TEXT NOT NULL,

    INDEX `vistas_Nombre_idx`(`Nombre`(100)),
    PRIMARY KEY (`Id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `vistascolumnas` (
    `Id` INTEGER NOT NULL AUTO_INCREMENT,
    `IdVista` INTEGER NOT NULL,
    `Nombre` TEXT NOT NULL,
    `Codigo` VARCHAR(100) NULL,
    `Mostrar` BOOLEAN NOT NULL,
    `Orden` INTEGER NOT NULL,

    INDEX `vistascolumnas_IdVista_idx`(`IdVista`),
    UNIQUE INDEX `vistascolumnas_IdVista_Codigo_key`(`IdVista`, `Codigo`),
    PRIMARY KEY (`Id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuariosvistascolumnas` (
    `Id` INTEGER NOT NULL AUTO_INCREMENT,
    `IdUsuario` INTEGER NOT NULL,
    `IdVista` INTEGER NOT NULL,
    `IdVistaColumna` INTEGER NOT NULL,
    `Nombre` TEXT NOT NULL,
    `Ancho` DECIMAL(10, 2) NOT NULL,
    `Mostrar` BOOLEAN NOT NULL,
    `Orden` INTEGER NOT NULL,

    UNIQUE INDEX `usuariosvistascolumnas_IdUsuario_IdVista_IdVistaColumna_key`(`IdUsuario`, `IdVista`, `IdVistaColumna`),
    PRIMARY KEY (`Id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `modulosfunciones` ADD CONSTRAINT `modulosfunciones_IdModulo_fkey` FOREIGN KEY (`IdModulo`) REFERENCES `modulos`(`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rolesfunciones` ADD CONSTRAINT `rolesfunciones_IdRol_fkey` FOREIGN KEY (`IdRol`) REFERENCES `roles`(`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rolesfunciones` ADD CONSTRAINT `rolesfunciones_IdFuncion_fkey` FOREIGN KEY (`IdFuncion`) REFERENCES `modulosfunciones`(`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_IdRol_fkey` FOREIGN KEY (`IdRol`) REFERENCES `roles`(`Id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_IdEstado_fkey` FOREIGN KEY (`IdEstado`) REFERENCES `usuariosestados`(`Id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuarios_recuperacion_clave` ADD CONSTRAINT `usuarios_recuperacion_clave_IdUsuario_fkey` FOREIGN KEY (`IdUsuario`) REFERENCES `usuarios`(`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `vistascolumnas` ADD CONSTRAINT `vistascolumnas_IdVista_fkey` FOREIGN KEY (`IdVista`) REFERENCES `vistas`(`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuariosvistascolumnas` ADD CONSTRAINT `usuariosvistascolumnas_IdUsuario_fkey` FOREIGN KEY (`IdUsuario`) REFERENCES `usuarios`(`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuariosvistascolumnas` ADD CONSTRAINT `usuariosvistascolumnas_IdVista_fkey` FOREIGN KEY (`IdVista`) REFERENCES `vistas`(`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuariosvistascolumnas` ADD CONSTRAINT `usuariosvistascolumnas_IdVistaColumna_fkey` FOREIGN KEY (`IdVistaColumna`) REFERENCES `vistascolumnas`(`Id`) ON DELETE CASCADE ON UPDATE CASCADE;
