/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19-11.8.6-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: bologneze_www
-- ------------------------------------------------------
-- Server version	11.8.6-MariaDB-5ubuntu0.1 from Ubuntu

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Temporary table structure for view `SIMPLE`
--

DROP TABLE IF EXISTS `SIMPLE`;
/*!50001 DROP VIEW IF EXISTS `SIMPLE`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
/*!50001 CREATE VIEW `SIMPLE` AS SELECT
 1 AS `id_post`,
  1 AS `site_name`,
  1 AS `name` */;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `posts`
--

DROP TABLE IF EXISTS `posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `posts` (
  `id_post` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `content` mediumtext DEFAULT NULL,
  `site_name` enum('MAIN','HARDWARE','ABOUT','NEWS','GALLERY') DEFAULT NULL,
  `placement` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id_post`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `posts`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `posts` WRITE;
/*!40000 ALTER TABLE `posts` DISABLE KEYS */;
INSERT INTO `posts` VALUES
(1,'Ta strona','To strona bologneze! Zapraszam do używania itd.<br> pozdrawiam!','MAIN',1,'2026-12-11 10:22:36','2026-12-13 19:47:48'),
(2,'Na początek - o mnie','<p> Mam na imię Michał i jestem uczniem 4 klasy technikum na kierunku \'technik programista\'. Lubię muzykę z lat 70\'-90\' i gram na gitarze. </p>','ABOUT',1,'2026-12-11 13:45:02','2026-12-13 11:10:11'),
(7,'Komputery i laptopy','<p>\n                Mam 1 PC i kilka laptopów:\n            </p>\n                <ul>\n                    <li>PC</li>\n                    <ul>\n                        <li>Ubuntu</li>\n                        <li>Intel i5 11th gen</li>\n                        <li>16 GB RAM DDR4</li>\n                        <li>1 TB SSD nvme</li>\n                        <li>NVIDIA RTX 3060</li>\n                    </ul>\n                    <li>Lenovo Thinkpad T480s - daily drive laptop</li>\n                    <ul>\n                        <li>Ubuntu</li>\n                        <li>Intel i5 8th gen</li>\n                        <li>16 GB RAM</li>\n                        <li>256 GB SSD</li>\n                    </ul>\n                    <li>Lenovo IdeaPad S12 - cudo z giełdy (za które lekko przepłaciłem, ale cóż)</li>\n                    <ul>\n                        <li>Void, Debian, Windows 7</li>\n                        <li>Intel Atom N270</li>\n                        <li>2 GB RAM DDR2 (shoutout <a href=\"https://klipcio.eu\">PFilip</a>)</li>\n                        <li>240GB HDD (w planach wymiana na 64GB SSD)</li>\n                    </ul>\n                    <li>Toshiba Satellite jakiś</li>\n                    <ul>\n                        <li>512 MB RAM</li>\n                        <li>Lipny procesor</li>\n                        <li>Ledwo działający HDD</li>\n                    </ul>\n                </ul>','HARDWARE',0,'2026-12-13 11:04:03','2026-12-13 12:32:35'),
(8,'O tej stronie','<p> Strona ta jest pewnego rodzaju formą nauki dla mnie. Jest możliwością nauczenia się nowych rzeczy, języków, praktyk, mechanizmów. Poprzednia strona była napisana w PHP, ale odszedłem od tego języka ze względu na nowocześniejsze rozwiązania </p>\n','ABOUT',2,'2026-12-13 11:12:45','2026-12-13 11:12:45'),
(9,'Minimalizm i brak designu',' Żyjemy w świecie, gdzie wszystko musi być przebodźcowujące i migające i walące czymś po oczach. Ja mam inne podejście i nienawidzę nowoczesnego designu. Chcę aby ta strona była prosta, skupiając się przede wszystkim na treści i funkcjach, a nie na wyglądzie. To według mnie nie jest na tyle ważne by poświęcać na to za dużo czasu.\n<br><br>\nSzczególnie patrząc na przeznaczenie tej strony. Nie będę z niej robił niewiadomo czego :) ','ABOUT',3,'2026-12-13 11:16:33','2026-12-13 11:16:33'),
(10,'Plany na stronę','Ta strona jest ciągle w budowie i nie wiem kiedy wyjdzie jakaś sensowna jej wersja, natomiast już działa! Więc enjoy it, a problemy i bugi zgłaszać na dc.<br>\nChciałbym aby na stronie znalazła się galeria moich zdjęć, twórczości i to jest taki główny zamysł na tą stronę.','MAIN',2,'2026-12-13 19:46:50','2026-12-13 19:49:07'),
(11,'Strona działa!','To jest niesamowite, ale ta strona serio działa! Działa, chodzi, stoi, wszystko robi! <i>Niesamowiteee</i>!!','NEWS',0,'2026-12-14 09:49:19','2026-12-14 09:49:19');
/*!40000 ALTER TABLE `posts` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `test`
--

DROP TABLE IF EXISTS `test`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `test` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `test`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `test` WRITE;
/*!40000 ALTER TABLE `test` DISABLE KEYS */;
INSERT INTO `test` VALUES
(1,'Michał'),
(2,'Artem'),
(3,'Jakub'),
(4,'Konstantyn'),
(5,'Konstantynopolitańczykówianeczka');
/*!40000 ALTER TABLE `test` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Final view structure for view `SIMPLE`
--

/*!50001 DROP VIEW IF EXISTS `SIMPLE`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_uca1400_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`bWWW`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `SIMPLE` AS select `posts`.`id_post` AS `id_post`,`posts`.`site_name` AS `site_name`,`posts`.`name` AS `name` from `posts` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-12-14 11:55:48
