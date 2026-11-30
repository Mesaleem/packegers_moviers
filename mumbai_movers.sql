-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: 127.0.0.1    Database: mumbai_movers
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `mumbai_movers`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `mumbai_movers` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `mumbai_movers`;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
INSERT INTO `cache` VALUES ('shifteasy-packers-movers-cache-356a192b7913b04c54574d18c28d46e6395428ab','i:1;',1796028127),('shifteasy-packers-movers-cache-356a192b7913b04c54574d18c28d46e6395428ab:timer','i:1796028127;',1796028127),('shifteasy-packers-movers-cache-5c785c036466adea360111aa28563bfd556b5fba','i:3;',1796032162),('shifteasy-packers-movers-cache-5c785c036466adea360111aa28563bfd556b5fba:timer','i:1796032162;',1796032162),('shifteasy-packers-movers-cache-captcha:01f53833-14aa-42ce-bc5a-2e233cbeee4f','s:5:\"69109\";',1796032019),('shifteasy-packers-movers-cache-captcha:0406af2a-50c4-4055-b270-e31c5493f0ed','s:5:\"21769\";',1796032565),('shifteasy-packers-movers-cache-captcha:07992c3c-3336-4f90-a1a4-e92523380ac7','s:5:\"72098\";',1796032287),('shifteasy-packers-movers-cache-captcha:0c7e9893-a3dc-4cf0-9124-22bf7da4beee','s:5:\"11668\";',1796028267),('shifteasy-packers-movers-cache-captcha:0f40dca9-a443-43ff-bb53-d6819f592bb5','s:5:\"68903\";',1796031802),('shifteasy-packers-movers-cache-captcha:16d18c1e-94ec-4216-a370-74f458938872','s:5:\"37375\";',1796032074),('shifteasy-packers-movers-cache-captcha:1784d32c-fb3c-4c8b-8f2a-122e48000978','s:5:\"79940\";',1796028318),('shifteasy-packers-movers-cache-captcha:1f0d0dac-9a33-4aef-b2a0-525084d50b54','s:5:\"67903\";',1796032170),('shifteasy-packers-movers-cache-captcha:1fa15c77-c664-4f48-9fbe-2bcdbc97d45e','s:5:\"34204\";',1796032092),('shifteasy-packers-movers-cache-captcha:26731c70-e062-4933-af4e-babc578d6f4c','s:5:\"51386\";',1796032548),('shifteasy-packers-movers-cache-captcha:2e7a889e-bdc2-4372-8043-5bab1e3b8401','s:5:\"56857\";',1796032193),('shifteasy-packers-movers-cache-captcha:340b75a2-1e25-4aa3-9183-0f2662857cf2','s:5:\"19745\";',1796029400),('shifteasy-packers-movers-cache-captcha:39e2b98a-715c-4acc-8eb0-cb096a013c46','s:5:\"62013\";',1796028266),('shifteasy-packers-movers-cache-captcha:3d4832b5-e5e0-430b-b872-bfe2a2c2821f','s:5:\"48296\";',1796032296),('shifteasy-packers-movers-cache-captcha:3da450f9-4393-4044-afd8-fae60b17d353','s:5:\"89536\";',1796031804),('shifteasy-packers-movers-cache-captcha:4522426f-5b70-4810-a71f-89b64dea7412','s:5:\"36911\";',1796032288),('shifteasy-packers-movers-cache-captcha:47bab1c2-1540-40dd-806e-6b793173900b','s:5:\"51083\";',1796032703),('shifteasy-packers-movers-cache-captcha:492f44e8-117c-4a8f-af97-e2546a4cfc38','s:5:\"62574\";',1796032075),('shifteasy-packers-movers-cache-captcha:4adf0688-2f95-4373-93c1-83af1f4d08dd','s:5:\"40604\";',1796028305),('shifteasy-packers-movers-cache-captcha:7088ad69-258a-44a3-b5ea-6fcd0d65b7a5','s:5:\"21327\";',1796032183),('shifteasy-packers-movers-cache-captcha:746ec551-e91c-4dfe-bec2-95803c44b11a','s:5:\"91641\";',1796032171),('shifteasy-packers-movers-cache-captcha:7b02de88-c6ed-4cb1-a1e1-03bf1e32b0dc','s:5:\"86366\";',1796028576),('shifteasy-packers-movers-cache-captcha:81839664-19ac-4614-a09e-1e5c521cb0b3','s:5:\"72834\";',1796032149),('shifteasy-packers-movers-cache-captcha:9da55366-a0f5-40c5-b934-44cbd4640293','s:5:\"88029\";',1796032195),('shifteasy-packers-movers-cache-captcha:a5916d5f-7a8d-49ef-95d7-a32d541298ba','s:5:\"83641\";',1796028319),('shifteasy-packers-movers-cache-captcha:a7cae1ea-58d0-4818-b042-4a33bf8d16a3','s:5:\"63147\";',1796032091),('shifteasy-packers-movers-cache-captcha:b28acda0-09d3-400a-9143-674af748a1c7','s:5:\"35823\";',1796032148),('shifteasy-packers-movers-cache-captcha:b3912d4f-37d4-4552-ab59-d0ee08202e80','s:5:\"35266\";',1796032129),('shifteasy-packers-movers-cache-captcha:b53e3878-f65e-48ed-b683-9b8956b1cb72','s:5:\"27541\";',1796028714),('shifteasy-packers-movers-cache-captcha:be739e2b-ce7b-4c1c-a2b8-8ea3a4c1e40b','s:5:\"43824\";',1796029399),('shifteasy-packers-movers-cache-captcha:c4fcb37b-8908-4673-8791-a8081be0f8ca','s:5:\"46724\";',1796028715),('shifteasy-packers-movers-cache-captcha:c8f1beb0-fb9b-48b9-87ac-53a28afc1b8b','s:5:\"76124\";',1796029697),('shifteasy-packers-movers-cache-captcha:d07f5215-098b-4bee-9918-fa3dea9bc9f8','s:5:\"71347\";',1796032549),('shifteasy-packers-movers-cache-captcha:d1bffd87-a95d-44e7-803b-25546c4cde4b','s:5:\"96299\";',1796032702),('shifteasy-packers-movers-cache-captcha:d29709f0-f9e5-4d44-ab10-59beaf97dcf9','s:5:\"57601\";',1796032023),('shifteasy-packers-movers-cache-captcha:d7349eac-c20d-4f5a-8d34-355936599657','s:5:\"88677\";',1796032128),('shifteasy-packers-movers-cache-captcha:e17e5f02-211e-4039-93a4-d7816bb3f1be','s:5:\"72197\";',1796032297),('shifteasy-packers-movers-cache-captcha:e1af76bd-2360-4b2a-b965-094d97c99bcd','s:5:\"66574\";',1796032181),('shifteasy-packers-movers-cache-captcha:ea38053d-501b-4e6b-9aa5-3c72c8d5715e','s:5:\"72791\";',1796028304),('shifteasy-packers-movers-cache-captcha:f61095a5-69c7-4d41-8007-0e2604efcb51','s:5:\"17444\";',1796032566),('shifteasy-packers-movers-cache-site_settings','a:13:{s:7:\"address\";s:43:\"Office address, Andheri East, Mumbai 400069\";s:5:\"email\";s:17:\"hello@example.com\";s:5:\"gstin\";N;s:5:\"hours\";s:26:\"Mon-Sun, 8:00 AM - 9:00 PM\";s:9:\"logo_path\";N;s:15:\"mail_encryption\";s:3:\"tls\";s:17:\"mail_from_address\";N;s:9:\"mail_host\";s:14:\"smtp.gmail.com\";s:9:\"mail_port\";s:3:\"587\";s:13:\"mail_username\";N;s:13:\"notify_emails\";N;s:5:\"phone\";s:15:\"+91 90000 00000\";s:8:\"whatsapp\";s:12:\"919000000000\";}',2111388186);
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_messages`
--

DROP TABLE IF EXISTS `contact_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `contact_messages` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `subject` varchar(255) DEFAULT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `ip` varchar(45) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_messages`
--

LOCK TABLES `contact_messages` WRITE;
/*!40000 ALTER TABLE `contact_messages` DISABLE KEYS */;
INSERT INTO `contact_messages` VALUES (1,'Demo Customer','9820000001',NULL,'Piano shifting','Do you move upright pianos? 3rd floor, no lift.',0,NULL,'2026-11-30 02:53:47','2026-11-30 02:53:47'),(2,'Demo Office Admin','9820000002','demo@example.com','Corporate tie-up','We relocate 10-15 employees a month. Can we discuss a corporate rate?',0,NULL,'2026-11-30 02:53:47','2026-11-30 02:53:47');
/*!40000 ALTER TABLE `contact_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `failed_jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) unsigned NOT NULL,
  `reserved_at` int(10) unsigned DEFAULT NULL,
  `available_at` int(10) unsigned NOT NULL,
  `created_at` int(10) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_11_30_074711_create_personal_access_tokens_table',1),(5,'2026_11_30_074712_create_service_areas_table',1),(6,'2026_11_30_074712_create_services_table',1),(7,'2026_11_30_074713_create_quote_requests_table',1),(8,'2026_11_30_074713_create_testimonials_table',1),(9,'2026_11_30_074714_create_contact_messages_table',1),(10,'2026_11_30_120000_add_admin_fields',2),(11,'2026_11_30_140000_create_settings_and_callback_fields',3);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) unsigned NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (1,'App\\Models\\User',1,'admin-panel','d244917fa7b01cd67a78e65993a27db4203c3e0dc43f7cf3cfdab041da201a58','[\"*\"]',NULL,NULL,'2026-11-30 02:53:48','2026-11-30 02:53:48'),(2,'App\\Models\\User',1,'admin-panel','7ea2c40f37ea3be6b8e73ca8184bf4a0a6a74a73ec8f9aeb86de2c35c1ab77df','[\"*\"]',NULL,NULL,'2026-11-30 02:53:57','2026-11-30 02:53:57'),(3,'App\\Models\\User',1,'admin-panel','eff9a7e407d4e202ccb7af3e8eadbbfe05f90b110d091b7f51565de3110eb4fd','[\"*\"]','2026-11-30 02:54:14',NULL,'2026-11-30 02:54:13','2026-11-30 02:54:14'),(5,'App\\Models\\User',1,'admin-panel','3e15b89ba90d9d9481a70da4d862fed62b4485e7ae31ba5f44bcea3e6441593b','[\"*\"]','2026-11-30 09:51:41',NULL,'2026-11-30 08:40:43','2026-11-30 09:51:41'),(6,'App\\Models\\User',1,'admin-panel','91d1c8fef97ec07c8254e64e1794e3e5c28505d7b475f935e0319f218f375ab2','[\"*\"]','2026-11-30 08:41:20',NULL,'2026-11-30 08:41:19','2026-11-30 08:41:20');
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quote_requests`
--

DROP TABLE IF EXISTS `quote_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `quote_requests` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `reference` varchar(20) NOT NULL,
  `name` varchar(255) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `move_type` varchar(30) NOT NULL,
  `house_size` varchar(20) DEFAULT NULL,
  `from_location` varchar(255) NOT NULL,
  `to_location` varchar(255) NOT NULL,
  `distance_km` int(10) unsigned DEFAULT NULL,
  `move_date` date DEFAULT NULL,
  `needs_vehicle_transport` tinyint(1) NOT NULL DEFAULT 0,
  `needs_storage` tinyint(1) NOT NULL DEFAULT 0,
  `notes` text DEFAULT NULL,
  `callback_type` varchar(12) NOT NULL DEFAULT 'now',
  `callback_at` datetime DEFAULT NULL,
  `admin_notes` text DEFAULT NULL,
  `estimate_min` int(10) unsigned DEFAULT NULL,
  `estimate_max` int(10) unsigned DEFAULT NULL,
  `final_price` int(10) unsigned DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'new',
  `contacted_at` timestamp NULL DEFAULT NULL,
  `source` varchar(40) DEFAULT NULL,
  `ip` varchar(45) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `quote_requests_reference_unique` (`reference`),
  KEY `quote_requests_status_created_at_index` (`status`,`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quote_requests`
--

LOCK TABLES `quote_requests` WRITE;
/*!40000 ALTER TABLE `quote_requests` DISABLE KEYS */;
INSERT INTO `quote_requests` VALUES (3,'SE-261130-F87E','Demo Amit','9219999632',NULL,'intercity','3bhk','Chembur','Bengaluru',1325,'2026-12-05',0,0,NULL,'now',NULL,NULL,13000,22100,16900,'booked',NULL,'demo',NULL,'2026-11-26 17:31:47','2026-11-26 17:31:47'),(4,'SE-261130-U0WS','Demo Arjun','9487094274',NULL,'home','office','Bandra','Bandra',31,'2026-12-31',0,0,NULL,'now',NULL,NULL,8000,13600,10400,'booked',NULL,'demo',NULL,'2026-11-19 19:15:47','2026-11-19 19:15:47'),(5,'SE-261130-PT82','Demo Vikram','9583328102',NULL,'home','2bhk','Vashi','Thane West',19,'2026-12-19',0,0,NULL,'now',NULL,NULL,14000,23800,18200,'booked',NULL,'demo',NULL,'2026-11-22 23:29:47','2026-11-22 23:29:47'),(6,'SE-261130-AFS2','Demo Neha','9908669715',NULL,'home','1bhk','Malad','Malad',44,'2026-12-28',0,0,NULL,'now',NULL,NULL,14000,23800,NULL,'surveyed',NULL,'demo',NULL,'2026-11-24 17:44:47','2026-11-24 17:44:47'),(7,'SE-261130-VER0','Demo Arjun','9351785799',NULL,'intercity','office','Malad','Bengaluru',871,'2026-12-02',0,0,NULL,'now',NULL,NULL,18000,30600,NULL,'contacted',NULL,'demo',NULL,'2026-11-21 02:39:47','2026-11-21 02:39:47'),(8,'SE-261130-7ASD','Demo Arjun','9722006086',NULL,'home','1bhk','Borivali','Andheri',36,'2026-12-16',0,0,NULL,'now',NULL,NULL,15000,25500,NULL,'new',NULL,'demo',NULL,'2026-11-19 21:21:47','2026-11-19 21:21:47'),(9,'SE-261130-TMIL','Demo Sneha','9641667315',NULL,'office','office','Borivali','Dadar',10,'2026-12-07',0,0,NULL,'now',NULL,NULL,14000,23800,NULL,'new',NULL,'demo',NULL,'2026-11-21 00:14:47','2026-11-21 00:14:47'),(10,'SE-261130-49AU','Demo Vikram','9326378387',NULL,'office','1bhk','Vashi','Powai',6,'2026-12-17',0,0,NULL,'now',NULL,NULL,13000,22100,NULL,'lost',NULL,'demo',NULL,'2026-11-22 20:13:47','2026-11-22 20:13:47'),(11,'SE-261130-YX2M','Demo Kavya','9736109891',NULL,'intercity','2bhk','Thane West','Ahmedabad',387,'2026-12-20',0,0,NULL,'now',NULL,'Survey done, booked for Sunday 9am.',16000,27200,14500,'booked','2026-11-30 02:58:59','demo',NULL,'2026-11-28 01:09:47','2026-11-30 02:58:59'),(12,'SE-261130-FXH5','Demo Kavya','9374941340',NULL,'home','1bhk','Andheri','Kharghar',30,'2026-12-09',0,0,NULL,'now',NULL,NULL,15000,25500,NULL,'contacted',NULL,'demo',NULL,'2026-11-21 18:20:47','2026-11-21 18:20:47'),(13,'SE-261130-72LK','Demo Vikram','9348403878',NULL,'home','2bhk','Bandra','Chembur',17,'2026-12-23',0,0,NULL,'now',NULL,NULL,6000,10200,NULL,'new',NULL,'demo',NULL,'2026-11-19 19:57:47','2026-11-19 19:57:47'),(14,'SE-261130-WNKD','Demo Amit','9805261733',NULL,'home','3bhk','Powai','Borivali',9,'2027-01-03',0,0,NULL,'now',NULL,NULL,14000,23800,NULL,'new',NULL,'demo',NULL,'2026-11-21 18:15:47','2026-11-21 18:15:47'),(15,'SE-261130-DXCF','Demo Amit','9749101216',NULL,'intercity','2bhk','Andheri','Hyderabad',526,'2026-12-12',0,0,NULL,'now',NULL,NULL,12000,20400,NULL,'contacted',NULL,'demo',NULL,'2026-11-25 16:57:47','2026-11-25 16:57:47'),(16,'SE-261130-VBYM','Demo Amit','9442880300',NULL,'office','1bhk','Malad','Vashi',13,'2027-01-06',0,0,NULL,'now',NULL,NULL,10000,17000,NULL,'surveyed',NULL,'demo',NULL,'2026-11-27 22:02:47','2026-11-27 22:02:47'),(17,'SE-261130-1SBD','Demo Rahul','9309365959',NULL,'home','4bhk','Borivali','Powai',13,'2027-01-06',0,0,NULL,'now',NULL,NULL,7000,11900,9100,'booked',NULL,'demo',NULL,'2026-11-25 20:41:47','2026-11-25 20:41:47'),(18,'SE-261130-OLM0','Demo Kavya','9462833230',NULL,'home','2bhk','Malad','Chembur',35,'2026-12-09',0,0,NULL,'now',NULL,NULL,13000,22100,16900,'completed',NULL,'demo',NULL,'2026-11-25 18:15:47','2026-11-25 18:15:47'),(19,'SE-261130-ZV2X','Demo Arjun','9191972993',NULL,'intercity','3bhk','Kharghar','Ahmedabad',362,'2026-12-20',0,0,NULL,'now',NULL,NULL,14000,23800,NULL,'new',NULL,'demo',NULL,'2026-11-20 17:34:47','2026-11-20 17:34:47'),(20,'SE-261130-BPEN','Demo Sneha','9431939242',NULL,'home','3bhk','Dadar','Bandra',31,'2026-12-31',0,0,NULL,'now',NULL,NULL,9000,15300,NULL,'surveyed',NULL,'demo',NULL,'2026-11-17 23:30:47','2026-11-17 23:30:47'),(21,'SE-261130-BS3E','Demo Kavya','9279758071',NULL,'home','3bhk','Dadar','Chembur',13,'2026-12-30',0,0,NULL,'now',NULL,'Called, survey Sat 11am',13000,22100,NULL,'contacted','2026-11-30 02:54:13','demo',NULL,'2026-11-28 18:42:47','2026-11-30 02:54:13'),(22,'SE-261130-N0TW','Demo Amit','9857246409',NULL,'home','4bhk','Kharghar','Thane West',7,'2026-12-17',0,0,NULL,'now',NULL,NULL,12000,20400,NULL,'new',NULL,'demo',NULL,'2026-11-22 18:24:47','2026-11-22 18:24:47'),(23,'SE-261130-DYUX','Demo Kavya','9340738915',NULL,'intercity','4bhk','Thane West','Ahmedabad',1078,'2026-12-17',0,0,NULL,'now',NULL,NULL,17000,28900,NULL,'lost',NULL,'demo',NULL,'2026-11-27 23:23:47','2026-11-27 23:23:47'),(24,'SE-261130-JKHO','Demo Neha','9342193099',NULL,'home','1bhk','Bandra','Vashi',16,'2026-12-21',0,0,NULL,'now',NULL,NULL,6000,10200,7800,'completed',NULL,'demo',NULL,'2026-11-28 22:38:47','2026-11-28 22:38:47'),(25,'SE-261130-LG5T','Demo Priya','9958139989',NULL,'home','4bhk','Thane West','Chembur',43,'2026-12-26',0,0,NULL,'now',NULL,NULL,13000,22100,NULL,'lost',NULL,'demo',NULL,'2026-11-18 02:50:47','2026-11-18 02:50:47'),(26,'SE-261130-JVS5','Demo Neha','9551367584',NULL,'office','1rk','Malad','Thane West',39,'2026-12-31',0,0,NULL,'now',NULL,NULL,15000,25500,NULL,'surveyed',NULL,'demo',NULL,'2026-11-18 00:27:47','2026-11-18 00:27:47'),(27,'SE-261130-XC34','Demo Kavya','9987572786',NULL,'intercity','office','Vashi','Delhi NCR',502,'2026-12-15',0,0,NULL,'now',NULL,NULL,9000,15300,NULL,'new',NULL,'demo',NULL,'2026-11-25 22:52:47','2026-11-25 22:52:47'),(28,'SE-261130-UYQ1','Demo Kavya','9201770710',NULL,'home','2bhk','Dadar','Borivali',34,'2026-12-04',0,0,NULL,'now',NULL,NULL,8000,13600,NULL,'new',NULL,'demo',NULL,'2026-11-27 00:31:47','2026-11-27 00:31:47'),(29,'SE-261130-TI1D','Demo Priya','9262324609',NULL,'home','office','Chembur','Kharghar',17,'2026-12-08',0,0,NULL,'now',NULL,NULL,20000,34000,NULL,'contacted',NULL,'demo',NULL,'2026-11-23 20:20:47','2026-11-23 20:20:47'),(30,'SE-261130-R651','Demo Rahul','9316870107',NULL,'home','2bhk','Borivali','Andheri',13,'2027-01-09',0,0,NULL,'now',NULL,NULL,6000,10200,7800,'booked',NULL,'demo',NULL,'2026-11-22 21:42:47','2026-11-22 21:42:47'),(31,'SE-261130-GFCZ','Demo Kavya','9624590746',NULL,'intercity','3bhk','Borivali','Pune',1040,'2026-12-24',0,0,NULL,'now',NULL,NULL,10000,17000,NULL,'new',NULL,'demo',NULL,'2026-11-20 19:49:47','2026-11-20 19:49:47'),(32,'SE-261130-OCIT','Demo Neha','9491414162',NULL,'home','1bhk','Borivali','Chembur',23,'2026-12-16',0,0,NULL,'now',NULL,NULL,15000,25500,19500,'booked',NULL,'demo',NULL,'2026-11-23 00:17:47','2026-11-23 00:17:47');
/*!40000 ALTER TABLE `quote_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service_areas`
--

DROP TABLE IF EXISTS `service_areas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `service_areas` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `zone` varchar(40) NOT NULL,
  `pincode` varchar(10) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `service_areas_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=44 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service_areas`
--

LOCK TABLES `service_areas` WRITE;
/*!40000 ALTER TABLE `service_areas` DISABLE KEYS */;
INSERT INTO `service_areas` VALUES (1,'Colaba','colaba','South Mumbai','400005',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(2,'Churchgate','churchgate','South Mumbai','400020',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(3,'Marine Lines','marine-lines','South Mumbai','400002',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(4,'Malabar Hill','malabar-hill','South Mumbai','400006',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(5,'Byculla','byculla','South Mumbai','400027',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(6,'Worli','worli','South Mumbai','400018',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(7,'Lower Parel','lower-parel','South Mumbai','400013',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(8,'Mahalaxmi','mahalaxmi','South Mumbai','400034',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(9,'Dadar','dadar','Central Mumbai','400014',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(10,'Matunga','matunga','Central Mumbai','400019',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(11,'Sion','sion','Central Mumbai','400022',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(12,'Kurla','kurla','Central Mumbai','400070',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(13,'Ghatkopar','ghatkopar','Central Mumbai','400077',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(14,'Vikhroli','vikhroli','Central Mumbai','400083',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(15,'Powai','powai','Central Mumbai','400076',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(16,'Bhandup','bhandup','Central Mumbai','400078',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(17,'Mulund','mulund','Central Mumbai','400080',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(18,'Bandra','bandra','Western Suburbs','400050',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(19,'Khar','khar','Western Suburbs','400052',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(20,'Santacruz','santacruz','Western Suburbs','400054',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(21,'Andheri','andheri','Western Suburbs','400053',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(22,'Jogeshwari','jogeshwari','Western Suburbs','400060',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(23,'Goregaon','goregaon','Western Suburbs','400063',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(24,'Malad','malad','Western Suburbs','400064',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(25,'Kandivali','kandivali','Western Suburbs','400067',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(26,'Borivali','borivali','Western Suburbs','400066',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(27,'Dahisar','dahisar','Western Suburbs','400068',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(28,'Mira Road','mira-road','Western Suburbs','401107',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(29,'Chembur','chembur','Harbour','400071',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(30,'Govandi','govandi','Harbour','400088',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(31,'Mankhurd','mankhurd','Harbour','400043',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(32,'Wadala','wadala','Harbour','400031',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(33,'Thane West','thane-west','Thane','400601',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(34,'Ghodbunder Road','ghodbunder-road','Thane','400615',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(35,'Kalwa','kalwa','Thane','400605',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(36,'Dombivli','dombivli','Thane','421201',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(37,'Kalyan','kalyan','Thane','421301',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(38,'Vashi','vashi','Navi Mumbai','400703',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(39,'Nerul','nerul','Navi Mumbai','400706',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(40,'Belapur','belapur','Navi Mumbai','400614',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(41,'Kharghar','kharghar','Navi Mumbai','410210',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(42,'Airoli','airoli','Navi Mumbai','400708',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(43,'Panvel','panvel','Navi Mumbai','410206',1,'2026-11-30 02:19:25','2026-11-30 02:19:25');
/*!40000 ALTER TABLE `service_areas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `services` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `icon` varchar(40) NOT NULL DEFAULT 'box',
  `summary` varchar(300) NOT NULL,
  `description` text NOT NULL,
  `highlights` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`highlights`)),
  `starting_price` int(10) unsigned DEFAULT NULL,
  `sort_order` smallint(5) unsigned NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `services_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (1,'home-shifting','Home Shifting','home','Door-to-door household moves within Mumbai, Thane and Navi Mumbai - packed, loaded, moved and unpacked.','From a 1 RK in Dadar to a 4 BHK in Powai, our trained crew handles every step: multi-layer packing with bubble wrap and corrugated sheets, careful dismantling and re-assembly of furniture, society and lift coordination, and unpacking at your new home. We plan around building timings, narrow staircases and no-entry hours for trucks.','[\"Free pre-move survey\",\"Furniture dismantling & re-fitting\",\"Society \\/ lift NOC help\",\"Same-day local moves\"]',4000,1,1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(2,'office-relocation','Office Relocation','building','Planned weekend and overnight office moves so your team is back at work on Monday.','We move workstations, servers, files and pantry with labelled crates and a floor-by-floor plan. IT equipment is packed in anti-static material and our team works nights and weekends to keep downtime close to zero. Ideal for offices in BKC, Lower Parel, Andheri, Navi Mumbai and Thane.','[\"Weekend \\/ night moves\",\"Labelled crate system\",\"IT & server handling\",\"Dedicated move manager\"]',15000,2,1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(3,'intercity-moving','Intercity Moving','truck','Mumbai to Pune, Bengaluru, Delhi, Hyderabad and across India with GPS-tracked trucks.','Choose a dedicated full truck for speed or a shared part-load for savings. Every consignment is tracked, insured on request and delivered by our own or verified partner crew at destination.','[\"Dedicated or shared truck\",\"Live tracking\",\"Transit insurance option\",\"Door delivery across India\"]',12000,3,1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(4,'car-bike-transport','Car & Bike Transport','car','Enclosed car carriers and crated bike transport with doorstep pickup.','Cars travel in closed or open carriers; bikes are fuel-drained, wrapped and crated. We record the vehicle condition with photos at pickup and delivery.','[\"Closed car carriers\",\"Photo condition report\",\"Bike crating\",\"Doorstep pickup & drop\"]',1500,4,1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(5,'storage','Storage & Warehousing','warehouse','Clean, CCTV-monitored storage for household goods, office files and vehicles - short or long term.','Moving between homes, renovating or going abroad for a while? Store your goods with us in palletised, pest-controlled space. Pay monthly, add or retrieve items with 24 hours notice.','[\"24x7 CCTV\",\"Pest controlled\",\"Monthly billing\",\"Pickup & delivery included\"]',2500,5,1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(6,'international-relocation','International Relocation','globe','Sea and air shipping from Mumbai with export packing, customs paperwork and destination delivery.','We prepare an inventory, pack to export standards with wooden crating where needed, and coordinate customs clearance and delivery through our overseas partners.','[\"Export-grade packing\",\"Customs documentation\",\"Sea (FCL\\/LCL) & air\",\"Destination partners\"]',NULL,6,1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(7,'packing-only','Packing & Unpacking','box','Only need packing help? Our crew packs fragile items, kitchens and wardrobes the right way.','Hire a packing crew by the hour or per room. We bring all material - cartons, wardrobe boxes, TV boxes, bubble wrap and stretch film - and label every box room-wise.','[\"All material included\",\"Room-wise labelling\",\"Fragile & antique care\",\"Hourly or per room\"]',2000,7,1,'2026-11-30 02:19:25','2026-11-30 02:19:25');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES ('KGy8HTvtWD0Ayk8ZwkblzWwC844Mi8Lt0sBR97TQ',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/6.28899.6 Chrome/156.0.8078.100 Electron/45.3.3 Safari/537.36 MSIX','YToyOntzOjY6Il90b2tlbiI7czo0MDoiY3h0dkxYallKdzBKZkhsUHZOZlRhdG43bno1RVRkTVFYZ0ljU3BBTyI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==',1796031113),('Wxtbnjp7O646IbuXAKPgZs7fHMlz582BTSv1kboF',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/6.28899.6 Chrome/156.0.8078.100 Safari/537.36 MSIX','YTozOntzOjY6Il90b2tlbiI7czo0MDoibkFWUm4xZWZmYzBoTUYwT1FtdFlxZXdtYXJJZmNuOG9YNThoVWcxcyI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMSI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==',1796031112);
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `settings` (
  `key` varchar(64) NOT NULL,
  `value` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
INSERT INTO `settings` VALUES ('address','Office address, Andheri East, Mumbai 400069','2026-11-30 08:40:55','2026-11-30 08:40:55'),('email','hello@example.com','2026-11-30 08:40:55','2026-11-30 08:41:09'),('gstin',NULL,'2026-11-30 08:40:55','2026-11-30 08:40:55'),('hours','Mon-Sun, 8:00 AM - 9:00 PM','2026-11-30 08:40:55','2026-11-30 08:41:09'),('logo_path',NULL,'2026-11-30 08:41:20','2026-11-30 08:41:44'),('mail_encryption','tls','2026-11-30 08:41:07','2026-11-30 08:41:09'),('mail_from_address',NULL,'2026-11-30 08:41:07','2026-11-30 08:41:09'),('mail_host','smtp.gmail.com','2026-11-30 08:41:07','2026-11-30 08:43:06'),('mail_port','587','2026-11-30 08:41:07','2026-11-30 08:41:09'),('mail_username',NULL,'2026-11-30 08:41:07','2026-11-30 08:41:09'),('notify_emails',NULL,'2026-11-30 08:41:07','2026-11-30 08:41:09'),('phone','+91 90000 00000','2026-11-30 08:40:55','2026-11-30 08:40:55'),('whatsapp','919000000000','2026-11-30 08:40:55','2026-11-30 08:41:09');
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `testimonials`
--

DROP TABLE IF EXISTS `testimonials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `testimonials` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `move_type` varchar(255) DEFAULT NULL,
  `rating` tinyint(3) unsigned NOT NULL DEFAULT 5,
  `message` text NOT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `testimonials`
--

LOCK TABLES `testimonials` WRITE;
/*!40000 ALTER TABLE `testimonials` DISABLE KEYS */;
INSERT INTO `testimonials` VALUES (1,'Sample Customer A','Andheri to Powai','2 BHK home',5,'Sample review: the team arrived on time, packed the kitchen carefully and finished by evening.',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(2,'Sample Customer B','Thane to Pune','Intercity',5,'Sample review: clear quote, no surprises on the day, and tracking updates throughout.',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(3,'Sample Customer C','BKC office','Office',4,'Sample review: weekend move of 40 workstations, everything labelled and ready on Monday.',1,'2026-11-30 02:19:25','2026-11-30 02:19:25'),(4,'Test','Test','2bkp',4,'good',1,'2026-11-30 09:48:07','2026-11-30 09:48:07');
/*!40000 ALTER TABLE `testimonials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `is_admin` tinyint(1) NOT NULL DEFAULT 0,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Admin','admin@shifteasy.test',NULL,'$2y$12$7vANDSshTInnG/lw4KO.C.F0adeZ1jgA6kqyjBZlJ4NII6gaWdqvK',1,NULL,'2026-11-30 02:53:26','2026-11-30 02:53:26');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'mumbai_movers'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-30 15:21:56
