BEGIN;

DROP TABLE IF EXISTS `cities`;
CREATE TABLE `cities` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `uuid` CHAR(36) NOT NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `timezone` INT NOT NULL,
    `geo_bounds` JSON NOT NULL,
    `is_active` TINYINT(1) NOT NULL DEFAULT 1,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `currencies`;
CREATE TABLE `currencies` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `code` VARCHAR(255) NOT NULL UNIQUE,
    `symbol` VARCHAR(255) NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `event_cohost_invites`;
CREATE TABLE `event_cohost_invites` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `eventId` INT UNSIGNED NOT NULL,
    `userId` VARCHAR(255) NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    FOREIGN KEY (`eventId`) REFERENCES `events` (`id`),
    FOREIGN KEY (`userId`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `event_cohosts`;
CREATE TABLE `event_cohosts` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `eventId` INT UNSIGNED NOT NULL,
    `userId` VARCHAR(255),
    `organizationId` VARCHAR(255),
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    FOREIGN KEY (`eventId`) REFERENCES `events` (`id`),
    FOREIGN KEY (`organizationId`) REFERENCES `organizations` (`id`),
    FOREIGN KEY (`userId`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `events`;
CREATE TABLE `events` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `uuid` VARCHAR(255) NOT NULL,
    `shortUrl` VARCHAR(255) NOT NULL,
    `userId` VARCHAR(255) NOT NULL,
    `organizationId` VARCHAR(255),
    `name` VARCHAR(128) NOT NULL,
    `latitude` FLOAT NOT NULL,
    `longitude` FLOAT NOT NULL,
    `description` TEXT,
    `photoId` INT,
    `start` DATETIME NOT NULL,
    `end` DATETIME,
    `eventInvitationTypeId` INT NOT NULL,
    `visibility` TEXT NOT NULL,
    `language` VARCHAR(64) NOT NULL,
    `categoryId` INT NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `post_likes`;
CREATE TABLE `post_likes` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `postId` INT UNSIGNED NOT NULL,
    `userId` VARCHAR(255) NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    FOREIGN KEY (`postId`) REFERENCES `posts` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `posts`;
CREATE TABLE `posts` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `parentId` INT UNSIGNED,
    `uuid` CHAR(36) NOT NULL UNIQUE,
    `userId` VARCHAR(255) NOT NULL,
    `postedOn` DATETIME NOT NULL,
    `text` TEXT NOT NULL,
    `photoId` VARCHAR(255),
    `photoBlurHash` VARCHAR(255),
    `postTypeId` INT NOT NULL,
    `eventId` INT UNSIGNED,
    `cityId` INT UNSIGNED NOT NULL,
    `organizationId` INT UNSIGNED,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `rsvp_requests`;
CREATE TABLE `rsvp_requests` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `eventId` INT UNSIGNED NOT NULL,
    `userId` VARCHAR(255) NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    FOREIGN KEY (`eventId`) REFERENCES `events` (`id`),
    FOREIGN KEY (`userId`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `rsvps`;
CREATE TABLE `rsvps` (
    `user_id` VARCHAR(255) NOT NULL,
    `event_id` INT UNSIGNED NOT NULL,
    `ticket_tier_id` INT UNSIGNED,
    `stripe_transaction_id` VARCHAR(255),
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    PRIMARY KEY (`user_id`, `event_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `ticket_tiers`;
CREATE TABLE `ticket_tiers` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `uuid` CHAR(36) NOT NULL UNIQUE,
    `user_id` INT UNSIGNED NOT NULL,
    `event_id` INT UNSIGNED NOT NULL,
    `ticket_limit` INT,
    `expires` DATETIME,
    `currency_id` INT UNSIGNED NOT NULL,
    `price` FLOAT,
    `label` VARCHAR(255) NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

COMMIT;
