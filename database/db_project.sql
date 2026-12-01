-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               8.4.3 - MySQL Community Server - GPL
-- Server OS:                    Win64
-- HeidiSQL Version:             12.8.0.6908
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Dumping database structure for campusfind
CREATE DATABASE IF NOT EXISTS `campusfind` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `campusfind`;

-- Dumping structure for table campusfind.category
CREATE TABLE IF NOT EXISTS `category` (
  `Category_ID` int NOT NULL AUTO_INCREMENT,
  `Category_Name` varchar(100) NOT NULL,
  PRIMARY KEY (`Category_ID`),
  UNIQUE KEY `uq_category_name` (`Category_Name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table campusfind.category: ~5 rows (approximately)
INSERT INTO `category` (`Category_ID`, `Category_Name`) VALUES
	(5, 'Accessories'),
	(4, 'Clothing'),
	(1, 'Electronics'),
	(3, 'Personal Items'),
	(2, 'School Supplies');

-- Dumping structure for table campusfind.claim
CREATE TABLE IF NOT EXISTS `claim` (
  `Claim_ID` int NOT NULL AUTO_INCREMENT,
  `User_ID` int NOT NULL,
  `Staff_ID` int NOT NULL,
  `Item_ID` int NOT NULL,
  `Claim_Date` date NOT NULL,
  `Claim_Status` varchar(30) NOT NULL,
  PRIMARY KEY (`Claim_ID`),
  KEY `User_ID` (`User_ID`),
  KEY `Staff_ID` (`Staff_ID`),
  KEY `Item_ID` (`Item_ID`),
  CONSTRAINT `claim_ibfk_1` FOREIGN KEY (`User_ID`) REFERENCES `user` (`User_ID`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `claim_ibfk_2` FOREIGN KEY (`Staff_ID`) REFERENCES `staff` (`Staff_ID`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `claim_ibfk_3` FOREIGN KEY (`Item_ID`) REFERENCES `item` (`Item_ID`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_claim_status` CHECK ((`Claim_Status` in (_utf8mb4'Pending',_utf8mb4'Verified')))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table campusfind.claim: ~2 rows (approximately)
INSERT INTO `claim` (`Claim_ID`, `User_ID`, `Staff_ID`, `Item_ID`, `Claim_Date`, `Claim_Status`) VALUES
	(1, 2, 1, 2, '2026-09-05', 'Verified'),
	(2, 4, 2, 4, '2026-09-06', 'Pending'),
	(3, 3, 1, 2, '2026-11-24', 'Verified');

-- Dumping structure for table campusfind.item
CREATE TABLE IF NOT EXISTS `item` (
  `Item_ID` int NOT NULL AUTO_INCREMENT,
  `Category_ID` int NOT NULL,
  `Item_Name` varchar(100) NOT NULL,
  `Description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`Item_ID`),
  KEY `Category_ID` (`Category_ID`),
  CONSTRAINT `item_ibfk_1` FOREIGN KEY (`Category_ID`) REFERENCES `category` (`Category_ID`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table campusfind.item: ~6 rows (approximately)
INSERT INTO `item` (`Item_ID`, `Category_ID`, `Item_Name`, `Description`) VALUES
	(1, 1, 'USB Flash Drive', 'Black 32GB USB flash drive'),
	(2, 1, 'Wireless Earphones', 'White wireless earphones'),
	(3, 2, 'Scientific Calculator', 'Black scientific calculator'),
	(4, 3, 'Wallet', 'Brown leather wallet'),
	(5, 4, 'School Jacket', 'Black school jacket'),
	(6, 5, 'Umbrella', 'Blue folding umbrella'),
	(7, 1, 'Power Bank', 'Black 10000mAh portable power bank'),
	(8, 1, 'Laptop Charger', 'Laptop charging adapter with black cable'),
	(9, 2, 'Notebook', 'Blue ruled notebook with handwritten notes'),
	(10, 2, 'Ballpen Set', 'Set of three black ballpoint pens'),
	(11, 3, 'Water Bottle', 'Stainless steel silver water bottle'),
	(12, 3, 'Wristwatch', 'Black digital wristwatch'),
	(13, 4, 'PE Shirt', 'White school physical education shirt'),
	(14, 4, 'Baseball Cap', 'Navy blue baseball cap'),
	(15, 5, 'Keychain', 'Small metal keychain with several keys'),
	(16, 5, 'Tote Bag', 'Beige canvas tote bag');

-- Dumping structure for table campusfind.location
CREATE TABLE IF NOT EXISTS `location` (
  `Location_ID` int NOT NULL AUTO_INCREMENT,
  `Location_Name` varchar(100) NOT NULL,
  `Description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`Location_ID`),
  UNIQUE KEY `uq_location_name` (`Location_Name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table campusfind.location: ~5 rows (approximately)
INSERT INTO `location` (`Location_ID`, `Location_Name`, `Description`) VALUES
	(1, 'Library', 'Main campus library'),
	(2, 'Canteen', 'School canteen'),
	(3, 'Computer Laboratory', 'Campus computer laboratory'),
	(4, 'Gymnasium', 'Main school gymnasium'),
	(5, 'Classroom Building', 'Main academic building');

-- Dumping structure for table campusfind.report
CREATE TABLE IF NOT EXISTS `report` (
  `Report_ID` int NOT NULL AUTO_INCREMENT,
  `User_ID` int NOT NULL,
  `Item_ID` int NOT NULL,
  `Location_ID` int NOT NULL,
  `Report_Type` varchar(30) NOT NULL,
  `Description` varchar(255) DEFAULT NULL,
  `Date_Reported` date NOT NULL,
  `Date_Lost_Found` date DEFAULT NULL,
  `Status` varchar(30) NOT NULL,
  `Photo` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`Report_ID`),
  KEY `User_ID` (`User_ID`),
  KEY `Item_ID` (`Item_ID`),
  KEY `Location_ID` (`Location_ID`),
  KEY `idx_report_status` (`Status`),
  CONSTRAINT `report_ibfk_1` FOREIGN KEY (`User_ID`) REFERENCES `user` (`User_ID`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `report_ibfk_2` FOREIGN KEY (`Item_ID`) REFERENCES `item` (`Item_ID`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `report_ibfk_3` FOREIGN KEY (`Location_ID`) REFERENCES `location` (`Location_ID`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_report_status` CHECK ((`Status` in (_utf8mb4'Lost',_utf8mb4'Found',_utf8mb4'Claimed',_utf8mb4'Returned',_utf8mb4'Unclaimed'))),
  CONSTRAINT `chk_report_type` CHECK ((`Report_Type` in (_utf8mb4'Lost',_utf8mb4'Found')))
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table campusfind.report: ~5 rows (approximately)
INSERT INTO `report` (`Report_ID`, `User_ID`, `Item_ID`, `Location_ID`, `Report_Type`, `Description`, `Date_Reported`, `Date_Lost_Found`, `Status`, `Photo`) VALUES
	(1, 1, 1, 1, 'Lost', 'Black USB flash drive was lost near the library tables', '2026-09-01', '2026-09-01', 'Lost', 'usb_drive.jpg'),
	(2, 2, 2, 2, 'Found', 'White wireless earphones found on a canteen table', '2026-09-02', '2026-09-02', 'Claimed', 'earphones.jpg'),
	(3, 3, 3, 3, 'Lost', 'Black scientific calculator missing after computer laboratory class', '2026-09-03', '2026-09-03', 'Lost', 'calculator.jpg'),
	(4, 3, 5, 4, 'Lost', 'black medium hoodie', '2026-11-02', '2026-11-02', 'Returned', NULL),
	(5, 3, 6, 2, 'Found', 'a black umbrella', '2026-11-30', '2026-11-30', 'Found', NULL),
	(6, 4, 7, 1, 'Lost', 'Black 10000mAh power bank left on a study table near the second-floor windows.', '2026-10-05', '2026-10-05', 'Lost', NULL),
	(7, 5, 8, 5, 'Found', 'Laptop charger with black cable found plugged into a wall outlet in Room 204.', '2026-10-08', '2026-10-08', 'Claimed', NULL),
	(8, 1, 9, 2, 'Lost', 'Blue ruled notebook with handwritten notes, last seen on a canteen table.', '2026-10-13', '2026-10-12', 'Lost', NULL),
	(9, 2, 10, 3, 'Found', 'Set of three black ballpoint pens found beside a computer unit.', '2026-10-15', '2026-10-15', 'Unclaimed', NULL),
	(10, 3, 11, 4, 'Lost', 'Silver stainless steel water bottle left on the gymnasium bleachers.', '2026-10-19', '2026-10-19', 'Returned', NULL),
	(11, 4, 12, 1, 'Found', 'Black digital wristwatch found on a shelf in the reference section.', '2026-10-22', '2026-10-22', 'Found', NULL),
	(12, 5, 13, 4, 'Lost', 'White PE shirt left in the gymnasium after a class session.', '2026-10-28', '2026-10-27', 'Lost', NULL),
	(13, 1, 14, 2, 'Found', 'Navy blue baseball cap found on a bench outside the canteen.', '2026-11-05', '2026-11-05', 'Found', NULL),
	(14, 2, 15, 5, 'Lost', 'Small metal keychain with several keys, possibly dropped in the hallway.', '2026-11-12', '2026-11-12', 'Lost', NULL),
	(15, 3, 16, 3, 'Found', 'Beige canvas tote bag found under a table in the computer laboratory.', '2026-11-19', '2026-11-18', 'Unclaimed', NULL);

-- Dumping structure for table campusfind.staff
CREATE TABLE IF NOT EXISTS `staff` (
  `Staff_ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) NOT NULL,
  `Email` varchar(100) NOT NULL,
  PRIMARY KEY (`Staff_ID`),
  UNIQUE KEY `uq_staff_email` (`Email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table campusfind.staff: ~2 rows (approximately)
INSERT INTO `staff` (`Staff_ID`, `Name`, `Email`) VALUES
	(1, 'Anna Lopez', 'anna.lopez@psu.edu.ph'),
	(2, 'Brian Santos', 'brian.santos@psu.edu.ph');

-- Dumping structure for table campusfind.user
CREATE TABLE IF NOT EXISTS `user` (
  `User_ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) NOT NULL,
  `Email` varchar(100) NOT NULL,
  `Contact_Number` varchar(20) DEFAULT NULL,
  `User_Type` varchar(30) NOT NULL,
  PRIMARY KEY (`User_ID`),
  UNIQUE KEY `uq_user_email` (`Email`),
  CONSTRAINT `chk_user_type` CHECK ((`User_Type` in (_utf8mb4'Student',_utf8mb4'Faculty',_utf8mb4'Staff')))
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Dumping data for table campusfind.user: ~5 rows (approximately)
INSERT INTO `user` (`User_ID`, `Name`, `Email`, `Contact_Number`, `User_Type`) VALUES
	(1, 'Maria Santos', 'maria@gmail.com', '09171234567', 'Student'),
	(2, 'John Cruz', 'john@gmail.com', '09181234567', 'Student'),
	(3, 'Angela Reyes', 'angela@gmail.com', '09191234567', 'Student'),
	(4, 'Mark Dela Cruz', 'mark@gmail.com', '09201234567', 'Student'),
	(5, 'Sofia Garcia', 'sofia@gmail.com', '09211234567', 'Faculty');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
