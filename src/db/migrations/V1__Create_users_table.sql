CREATE DATABASE IF NOT EXISTS `user-data-service`;
USE `user-data-service`;
CREATE TABLE IF NOT EXISTS `blocks` (
	`userId` INT NOT NULL,
	`blockedUserId` INT NOT NULL,
	`createdAt` DATETIME NOT NULL,
	`updatedAt` DATETIME NOT NULL,
	PRIMARY KEY(`userId`, `blockedUserId`)
);
CREATE TABLE IF NOT EXISTS `followings` (
	`userId` INT NOT NULL,
	`followingId` INT NOT NULL,
	`createdAt` DATETIME NOT NULL,
	`updatedAt` DATETIME NOT NULL,
	PRIMARY KEY(`userId`, `followingId`)
);
CREATE TABLE IF NOT EXISTS `sms_verifications` (
	`id` INT AUTO_INCREMENT,
	`userId` INT NOT NULL,
	`secretCode` VARCHAR(6) NOT NULL,
	`expirationDate` DATETIME NOT NULL,
	`isFulfilled` TINYINT(1) NOT NULL DEFAULT 0,
	`createdAt` DATETIME NOT NULL,
	`updatedAt` DATETIME NOT NULL,
	PRIMARY KEY(`id`)
);
CREATE TABLE IF NOT EXISTS `users` (
	`id` INT AUTO_INCREMENT,
	`uuid` VARCHAR(255) NOT NULL,
	`phoneNumber` VARCHAR(255) NOT NULL UNIQUE,
	`isConfirmed` TINYINT(1) NOT NULL DEFAULT 0,
	`firstName` VARCHAR(255),
	`lastName` VARCHAR(255),
	`bio` VARCHAR(255),
	`profilePhotoId` VARCHAR(255),
	`profilePhotoBlurhash` VARCHAR(255),
	`isActive` TINYINT(1) NOT NULL DEFAULT 1,
	`createdAt` DATETIME NOT NULL,
	`updatedAt` DATETIME NOT NULL,
	PRIMARY KEY(`id`)
);
CREATE INDEX IF NOT EXISTS `followings_following_id` ON `followings` (
	`followingId`
);
CREATE INDEX IF NOT EXISTS `followings_following_id_user_id` ON `followings` (
	`followingId`,
	`userId`
);
CREATE UNIQUE INDEX IF NOT EXISTS `users_uuid` ON `users` (
	`uuid`
); 