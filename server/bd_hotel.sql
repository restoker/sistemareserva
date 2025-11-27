-- phpMyAdmin SQL Dump
-- version 4.9.7
-- https://www.phpmyadmin.net/
--
-- Servidor: localhost:3306
-- Tiempo de generación: 22-03-2022 a las 10:09:10
-- Versión del servidor: 5.6.41-84.1
-- Versión de PHP: 7.3.32

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `hotsolor_bd_hotel_cuzco`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `caja`
--

CREATE TABLE `caja` (
  `id` int(11) NOT NULL,
  `fecha_apertura` datetime DEFAULT NULL,
  `fecha_cierre` datetime DEFAULT NULL,
  `monto_apertura` double DEFAULT NULL,
  `monto_cierre` double DEFAULT NULL,
  `estado` int(11) NOT NULL DEFAULT '0',
  `id_usuario` int(11) DEFAULT NULL,
  `fecha_creada` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `caja`
--

INSERT INTO `caja` (`id`, `fecha_apertura`, `fecha_cierre`, `monto_apertura`, `monto_cierre`, `estado`, `id_usuario`, `fecha_creada`) VALUES
(13, '2021-09-01 13:57:14', '2021-09-27 18:54:59', 0, -667.5, 0, 2, '2021-09-01 11:57:18'),
(14, '2021-09-27 18:56:43', '2022-01-02 21:18:39', 399.9, -86, 0, 10, '2021-09-27 16:57:38'),
(15, '2022-01-02 21:19:31', '2022-01-03 07:14:51', 302.2, 0, 0, 10, '2022-01-02 20:20:03'),
(16, '2022-01-03 07:16:01', '2022-01-03 15:40:09', 604.2, -44.1, 0, 2, '2022-01-03 06:16:10'),
(17, '2022-01-03 15:43:39', '2022-01-03 16:54:52', 1370.1, 0, 0, 9, '2022-01-03 14:43:58'),
(18, '2022-01-03 17:04:26', '2022-01-04 23:05:34', 371.1, -56, 0, 10, '2022-01-03 16:06:30'),
(19, '2022-01-04 23:06:00', '2022-01-05 07:35:07', 2221.3, -335.5, 0, 10, '2022-01-04 22:06:16'),
(20, '2022-01-05 08:07:23', '2022-01-05 08:08:52', 2290.3, 0, 0, 10, '2022-01-05 07:07:37'),
(21, '2022-01-05 08:09:14', '2022-01-05 08:15:42', 1886.3, -300.5, 0, 2, '2022-01-05 07:09:48'),
(22, '2022-01-05 08:16:26', '2022-01-05 16:23:59', 2290.3, 0, 0, 2, '2022-01-05 07:16:38'),
(23, '2022-01-05 18:49:32', '2022-01-05 19:10:55', 2290.3, 0, 0, 9, '2022-01-05 17:49:41'),
(24, '2022-01-05 19:54:07', '2022-01-06 19:09:28', 2290.3, 0, 0, 2, '2022-01-05 18:54:16'),
(25, '2022-01-06 19:09:52', '2022-01-07 07:28:33', 2280.8, -4, 0, 10, '2022-01-06 18:10:12'),
(26, '2022-01-07 17:04:58', '2022-01-08 07:04:40', 2321.2, -7, 0, 10, '2022-01-07 16:06:15'),
(27, '2022-01-08 07:41:20', '2022-01-08 14:40:06', 2314.2, -5, 0, 2, '2022-01-08 06:41:36'),
(28, '2022-01-08 14:42:11', '2022-01-08 16:56:20', 3109.2, 0, 0, 9, '2022-01-08 13:42:29'),
(29, '2022-01-08 17:15:11', '2022-01-09 07:03:40', 3109.2, -15, 0, 10, '2022-01-08 16:16:53'),
(30, '2022-01-09 07:09:35', '2022-01-09 13:50:24', 3706.2, -30, 0, 2, '2022-01-09 06:09:49'),
(31, '2022-01-09 17:22:52', '2022-01-09 20:53:16', 3109.2, 0, 0, 9, '2022-01-09 16:23:31'),
(32, '2022-01-09 21:34:14', '2022-01-10 07:19:39', 3679.2, -206, 0, 10, '2022-01-09 20:34:36'),
(33, '2022-01-10 11:39:27', '2022-01-10 22:47:05', 3813.2, -234, 0, 2, '2022-01-10 10:39:44'),
(34, '2022-01-10 22:53:54', '2022-01-11 07:49:33', 3579.2, 0, 0, 11, '2022-01-10 21:54:11'),
(35, '2022-01-11 07:50:21', '2022-01-12 07:28:18', 3579.2, -9.7, 0, 2, '2022-01-11 06:50:36'),
(36, '2022-01-12 07:28:35', '2022-01-12 14:41:10', 4355, -123, 0, 2, '2022-01-12 06:28:44'),
(37, '2022-01-12 14:44:57', '2022-01-13 07:05:39', 4473, -6, 0, 10, '2022-01-12 13:45:26'),
(38, '2022-01-13 07:19:34', '2022-01-13 12:29:18', 4568, 0, 0, 2, '2022-01-13 06:19:48'),
(39, '2022-01-13 17:02:38', '2022-01-15 07:07:27', 4659, -28, 0, 10, '2022-01-13 16:03:08'),
(40, '2022-01-18 07:37:59', '2022-01-25 07:05:00', 5226, -7, 0, 11, '2022-01-18 06:38:12'),
(41, '2022-01-25 07:07:08', '2022-01-25 07:07:36', 6620, 0, 0, 11, '2022-01-25 06:07:23'),
(42, '2022-01-25 07:08:28', NULL, 6600.2, NULL, 1, 11, '2022-01-25 06:08:39');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categoria`
--

CREATE TABLE `categoria` (
  `id` int(11) NOT NULL,
  `nombre` varchar(80) DEFAULT NULL,
  `imagen` varchar(255) DEFAULT NULL,
  `fecha_creada` datetime DEFAULT NULL,
  `estado` int(11) NOT NULL DEFAULT '1',
  `precio` float NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `categoria`
--

INSERT INTO `categoria` (`id`, `nombre`, `imagen`, `fecha_creada`, `estado`, `precio`) VALUES
(1, 'SIMPLE', 'sdsd.jpg', '2019-08-27 21:34:05', 0, 0),
(2, 'HABITACION SIMPLE ', 'IMG_8888.jpg', '2019-08-27 22:18:25', 0, 30),
(3, 'HABITACION DOBLE', 'IMG_895j2.jpg', '2019-08-27 22:18:31', 1, 35),
(4, 'HABITACION SIMPLE ', 'WhatsApp_Image_2021-08-19_at_4.38.40_PM_2.jpeg', '2020-02-23 16:53:03', 1, 40),
(5, 'HABITACION TRIPLE', 'IMG_8980.jpg', '2020-10-28 19:55:46', 1, 0),
(6, 'PREMIUM DOBLE', 'premiumdoble.jpeg', '2020-10-28 19:56:18', 0, 0),
(7, 'JUNIOR SUITE', 'juniorsuite.jpeg', '2020-10-28 19:56:37', 0, 0),
(8, 'CAMA ADICIONAL', 'adicional.jpeg', '2020-10-28 21:43:17', 0, 0),
(9, 'HABITACION FAMILIAR', 'IMG_8832.jpg', '2021-08-19 17:42:50', 1, 0),
(10, 'HABITACION MATRIMONIAL', 'IMG_8888_1.jpg', '2021-08-19 17:55:06', 1, 0);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categoria_p`
--

CREATE TABLE `categoria_p` (
  `id` int(11) NOT NULL,
  `nombre` varchar(65) DEFAULT NULL,
  `estado` int(11) NOT NULL DEFAULT '1',
  `fecha_creada` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `categoria_p`
--

INSERT INTO `categoria_p` (`id`, `nombre`, `estado`, `fecha_creada`) VALUES
(1, 'BAZAR', 1, '2019-11-27 00:35:19'),
(2, 'RESTAURANTE', 1, '2019-11-27 02:51:45'),
(3, 'LAVANDERIA', 1, '2019-11-27 03:32:22'),
(4, 'BAR', 1, '2020-10-28 19:40:56'),
(5, 'LAVANDERIA', 0, '2020-10-28 19:41:28');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cliente_proceso`
--

CREATE TABLE `cliente_proceso` (
  `id` int(11) NOT NULL,
  `id_cliente` int(11) DEFAULT NULL,
  `id_proceso` int(11) DEFAULT NULL,
  `sesion` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `cliente_proceso`
--

INSERT INTO `cliente_proceso` (`id`, `id_cliente`, `id_proceso`, `sesion`) VALUES
(479, 726, 497, '24151b1166537e60a913304d55c9e7ff'),
(480, 726, 0, '24151b1166537e60a913304d55c9e7ff'),
(481, 726, 0, '24151b1166537e60a913304d55c9e7ff'),
(482, 726, 0, '24151b1166537e60a913304d55c9e7ff'),
(483, 726, 0, '24151b1166537e60a913304d55c9e7ff'),
(484, 728, 498, '24151b1166537e60a913304d55c9e7ff'),
(485, 729, 499, '24151b1166537e60a913304d55c9e7ff'),
(486, 726, 0, '24151b1166537e60a913304d55c9e7ff'),
(487, 730, 500, '24151b1166537e60a913304d55c9e7ff'),
(488, 731, 501, '24151b1166537e60a913304d55c9e7ff'),
(489, 732, 504, '24151b1166537e60a913304d55c9e7ff'),
(490, 733, 505, '24151b1166537e60a913304d55c9e7ff'),
(491, 734, 506, '24151b1166537e60a913304d55c9e7ff'),
(492, 735, 507, '24151b1166537e60a913304d55c9e7ff'),
(493, 736, 509, '24151b1166537e60a913304d55c9e7ff'),
(494, 737, 510, '24151b1166537e60a913304d55c9e7ff'),
(495, 738, 511, '24151b1166537e60a913304d55c9e7ff'),
(496, 739, 512, '24151b1166537e60a913304d55c9e7ff'),
(497, 740, 513, '24151b1166537e60a913304d55c9e7ff'),
(498, 729, 514, '24151b1166537e60a913304d55c9e7ff'),
(499, 729, 515, '24151b1166537e60a913304d55c9e7ff'),
(500, 729, 516, '24151b1166537e60a913304d55c9e7ff'),
(501, 726, 517, '24151b1166537e60a913304d55c9e7ff'),
(502, 726, 518, '24151b1166537e60a913304d55c9e7ff'),
(503, 741, 519, '24151b1166537e60a913304d55c9e7ff'),
(504, 742, 520, '24151b1166537e60a913304d55c9e7ff'),
(505, 743, 521, '24151b1166537e60a913304d55c9e7ff'),
(506, 743, 522, '24151b1166537e60a913304d55c9e7ff'),
(507, 744, 523, '24151b1166537e60a913304d55c9e7ff'),
(508, 744, 524, '24151b1166537e60a913304d55c9e7ff'),
(509, 745, 525, '24151b1166537e60a913304d55c9e7ff'),
(510, 746, 526, '24151b1166537e60a913304d55c9e7ff'),
(511, 747, 527, '24151b1166537e60a913304d55c9e7ff'),
(512, 745, 528, '24151b1166537e60a913304d55c9e7ff'),
(513, 748, 529, '24151b1166537e60a913304d55c9e7ff'),
(514, 749, 530, '24151b1166537e60a913304d55c9e7ff'),
(515, 737, 531, '24151b1166537e60a913304d55c9e7ff'),
(516, 750, 532, '24151b1166537e60a913304d55c9e7ff'),
(517, 750, 533, '24151b1166537e60a913304d55c9e7ff'),
(518, 751, 534, '24151b1166537e60a913304d55c9e7ff'),
(519, 752, 535, '24151b1166537e60a913304d55c9e7ff'),
(520, 752, 536, '24151b1166537e60a913304d55c9e7ff'),
(521, 753, 537, '24151b1166537e60a913304d55c9e7ff'),
(522, 754, 538, '24151b1166537e60a913304d55c9e7ff'),
(523, 755, 539, '24151b1166537e60a913304d55c9e7ff'),
(524, 756, 540, '24151b1166537e60a913304d55c9e7ff'),
(525, 757, 541, '24151b1166537e60a913304d55c9e7ff'),
(526, 758, 542, '24151b1166537e60a913304d55c9e7ff'),
(527, 753, 543, '24151b1166537e60a913304d55c9e7ff'),
(528, 759, 544, '24151b1166537e60a913304d55c9e7ff'),
(529, 760, 545, '24151b1166537e60a913304d55c9e7ff'),
(530, 761, 546, '24151b1166537e60a913304d55c9e7ff'),
(531, 762, 547, '24151b1166537e60a913304d55c9e7ff'),
(532, 763, 548, '24151b1166537e60a913304d55c9e7ff'),
(533, 764, 549, '24151b1166537e60a913304d55c9e7ff'),
(534, 765, 550, '24151b1166537e60a913304d55c9e7ff'),
(535, 740, 551, '24151b1166537e60a913304d55c9e7ff'),
(536, 766, 552, '24151b1166537e60a913304d55c9e7ff'),
(537, 767, 553, '24151b1166537e60a913304d55c9e7ff'),
(538, 768, 554, '24151b1166537e60a913304d55c9e7ff'),
(539, 769, 555, '24151b1166537e60a913304d55c9e7ff'),
(540, 770, 556, '24151b1166537e60a913304d55c9e7ff'),
(541, 771, 557, '24151b1166537e60a913304d55c9e7ff'),
(542, 772, 558, '24151b1166537e60a913304d55c9e7ff'),
(543, 773, 559, '24151b1166537e60a913304d55c9e7ff'),
(544, 774, 560, '24151b1166537e60a913304d55c9e7ff'),
(545, 774, 561, '24151b1166537e60a913304d55c9e7ff'),
(546, 754, 562, '24151b1166537e60a913304d55c9e7ff'),
(547, 775, 563, '24151b1166537e60a913304d55c9e7ff'),
(548, 776, 564, '24151b1166537e60a913304d55c9e7ff'),
(549, 777, 565, '24151b1166537e60a913304d55c9e7ff'),
(550, 777, 566, '24151b1166537e60a913304d55c9e7ff'),
(551, 744, 567, '24151b1166537e60a913304d55c9e7ff'),
(552, 777, 568, '24151b1166537e60a913304d55c9e7ff'),
(553, 778, 569, '24151b1166537e60a913304d55c9e7ff'),
(554, 781, 572, '24151b1166537e60a913304d55c9e7ff'),
(555, 781, 573, '24151b1166537e60a913304d55c9e7ff'),
(556, 783, 575, '24151b1166537e60a913304d55c9e7ff'),
(557, 778, 576, '24151b1166537e60a913304d55c9e7ff'),
(558, 784, 577, '24151b1166537e60a913304d55c9e7ff'),
(559, 785, 578, '24151b1166537e60a913304d55c9e7ff'),
(560, 785, 579, '24151b1166537e60a913304d55c9e7ff'),
(561, 786, 580, '24151b1166537e60a913304d55c9e7ff'),
(562, 783, 581, '24151b1166537e60a913304d55c9e7ff'),
(563, 788, 582, '24151b1166537e60a913304d55c9e7ff'),
(564, 791, 586, 'b7dd683b246d14356616d213fb7dd6be'),
(565, 793, 587, 'b7dd683b246d14356616d213fb7dd6be'),
(566, 794, 588, 'b7dd683b246d14356616d213fb7dd6be'),
(567, 797, 589, 'b7dd683b246d14356616d213fb7dd6be'),
(568, 798, 590, 'b7dd683b246d14356616d213fb7dd6be'),
(569, 801, 591, 'b7dd683b246d14356616d213fb7dd6be'),
(570, 802, 592, 'b7dd683b246d14356616d213fb7dd6be'),
(571, 803, 593, 'b7dd683b246d14356616d213fb7dd6be'),
(572, 805, 594, 'b7dd683b246d14356616d213fb7dd6be'),
(573, 807, 595, 'b7dd683b246d14356616d213fb7dd6be'),
(574, 811, 596, 'b7dd683b246d14356616d213fb7dd6be'),
(575, 813, 597, 'b7dd683b246d14356616d213fb7dd6be'),
(576, 815, 598, 'b7dd683b246d14356616d213fb7dd6be'),
(577, 816, 599, 'b7dd683b246d14356616d213fb7dd6be'),
(578, 778, 600, 'b7dd683b246d14356616d213fb7dd6be'),
(579, 778, 601, 'b7dd683b246d14356616d213fb7dd6be'),
(580, 818, 602, 'b7dd683b246d14356616d213fb7dd6be'),
(581, 821, 605, 'b7dd683b246d14356616d213fb7dd6be'),
(582, 823, 606, 'b7dd683b246d14356616d213fb7dd6be'),
(583, 826, 607, 'b7dd683b246d14356616d213fb7dd6be'),
(584, 828, 608, 'b7dd683b246d14356616d213fb7dd6be'),
(585, 830, 609, 'b7dd683b246d14356616d213fb7dd6be'),
(586, 831, 610, 'b7dd683b246d14356616d213fb7dd6be'),
(587, 832, 612, 'b7dd683b246d14356616d213fb7dd6be'),
(588, 833, 613, 'b7dd683b246d14356616d213fb7dd6be'),
(589, 834, 614, 'b7dd683b246d14356616d213fb7dd6be'),
(590, 835, 615, 'b7dd683b246d14356616d213fb7dd6be'),
(591, 818, 616, 'b7dd683b246d14356616d213fb7dd6be'),
(592, 832, 617, 'b7dd683b246d14356616d213fb7dd6be'),
(593, 836, 618, 'b7dd683b246d14356616d213fb7dd6be'),
(594, 721, 620, 'b7dd683b246d14356616d213fb7dd6be'),
(595, 721, 622, 'b7dd683b246d14356616d213fb7dd6be'),
(596, 721, 624, 'b7dd683b246d14356616d213fb7dd6be'),
(597, 750, 628, 'b7dd683b246d14356616d213fb7dd6be'),
(598, 721, 629, 'b7dd683b246d14356616d213fb7dd6be'),
(599, 837, 635, 'b7dd683b246d14356616d213fb7dd6be'),
(600, 832, 637, 'b7dd683b246d14356616d213fb7dd6be'),
(601, 721, 639, '57208b3cf2e651fba9b08f2da7f6d0f0');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `comisionista`
--

CREATE TABLE `comisionista` (
  `id` int(11) NOT NULL,
  `nombre` varchar(255) DEFAULT NULL,
  `detalle` varchar(255) DEFAULT NULL,
  `porcentaje` float NOT NULL DEFAULT '10',
  `fecha_creada` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `configuracion`
--

CREATE TABLE `configuracion` (
  `id` int(11) NOT NULL,
  `nombre` varchar(255) DEFAULT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `razon_social` varchar(50) NOT NULL,
  `ubigeo_codigo` varchar(10) NOT NULL,
  `departamento` varchar(100) NOT NULL,
  `provincia` varchar(100) NOT NULL,
  `distrito` varchar(100) NOT NULL,
  `estado` varchar(255) DEFAULT NULL,
  `telefono` varchar(15) DEFAULT NULL,
  `fax` varchar(25) DEFAULT NULL,
  `rnc` varchar(25) DEFAULT NULL,
  `registro_empresarial` varchar(255) DEFAULT NULL,
  `ciudad` varchar(255) DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `igv` double DEFAULT NULL,
  `acronimo` varchar(20) DEFAULT NULL,
  `moneda` varchar(20) DEFAULT NULL,
  `simbolo` varchar(20) DEFAULT NULL,
  `usuario_app` varchar(50) DEFAULT NULL,
  `clave_app` varchar(50) DEFAULT NULL,
  `usuario_sol` varchar(50) DEFAULT NULL,
  `clave_sol` varchar(50) DEFAULT NULL,
  `pass_firma` varchar(20) DEFAULT NULL,
  `fac_elec` varchar(10) NOT NULL DEFAULT '3'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `configuracion`
--

INSERT INTO `configuracion` (`id`, `nombre`, `direccion`, `razon_social`, `ubigeo_codigo`, `departamento`, `provincia`, `distrito`, `estado`, `telefono`, `fax`, `rnc`, `registro_empresarial`, `ciudad`, `logo`, `igv`, `acronimo`, `moneda`, `simbolo`, `usuario_app`, `clave_app`, `usuario_sol`, `clave_sol`, `pass_firma`, `fac_elec`) VALUES
(1, 'HOTEL SOL DEL ORIENTE CUSCO', 'av. tullumayo 872, sol del oriente hotel', 'SOL DEL CUSCO PERU SRL', '060801', 'CUSCO', 'CUSCO', 'CUSCO', 'CUSCO', '084233990', 'NULL', '20564517659', 'NULL', 'PERU', 'logo.jpg', 0, 'IGV', 'SOL', 'S/.', NULL, NULL, 'YNKARY70', 'YNKARY70', '123456', '3');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `contacto`
--

CREATE TABLE `contacto` (
  `id` int(11) NOT NULL,
  `documento` varchar(12) DEFAULT NULL,
  `nombre` varchar(255) DEFAULT NULL,
  `telefono` varchar(12) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `id_persona` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `esperado`
--

CREATE TABLE `esperado` (
  `id` int(11) NOT NULL,
  `mes` varchar(11) DEFAULT NULL,
  `anio` int(11) DEFAULT NULL,
  `cantidad` int(11) NOT NULL DEFAULT '1',
  `fecha_creada` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `facturas`
--

CREATE TABLE `facturas` (
  `id_fac` bigint(20) NOT NULL,
  `id_pventa` bigint(20) DEFAULT NULL,
  `id_phabitacion` bigint(20) DEFAULT NULL,
  `id_cliente` bigint(20) DEFAULT NULL COMMENT 'cliente que usa el app',
  `id_comprobante` int(11) DEFAULT NULL COMMENT 'serie del comprobante',
  `id_serie_fk` int(11) NOT NULL,
  `id_local_caja` int(11) DEFAULT NULL,
  `numero_documento` varchar(15) COLLATE utf8_spanish_ci DEFAULT NULL,
  `id_tipo_moneda` int(11) DEFAULT NULL,
  `tipo_cambio` decimal(11,2) DEFAULT NULL,
  `id_tipo_pago` char(3) COLLATE utf8_spanish_ci DEFAULT NULL,
  `name_cliente` varchar(200) COLLATE utf8_spanish_ci DEFAULT NULL,
  `flag_guia_remitente` char(1) COLLATE utf8_spanish_ci DEFAULT '0',
  `id_gruia_remision` bigint(20) DEFAULT NULL,
  `numero_guia_remitente_tmp` varchar(15) COLLATE utf8_spanish_ci DEFAULT NULL COMMENT 'es de manera temporal',
  `numero_guia_transportista` varchar(15) COLLATE utf8_spanish_ci DEFAULT NULL,
  `orden_compra` varchar(20) COLLATE utf8_spanish_ci DEFAULT NULL,
  `fecha_emision` date DEFAULT NULL,
  `fecha_vencimiento` date DEFAULT NULL,
  `observaciones` text COLLATE utf8_spanish_ci,
  `pais` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `igv` decimal(8,2) DEFAULT NULL,
  `recibido` decimal(11,2) DEFAULT NULL,
  `vuelto` decimal(11,2) DEFAULT NULL,
  `total_exonerada` decimal(11,2) DEFAULT NULL,
  `total_inafecta` decimal(11,2) DEFAULT NULL,
  `total_gravada` decimal(11,2) DEFAULT NULL,
  `total_igv` decimal(11,2) DEFAULT NULL,
  `total_gratuita` decimal(11,2) DEFAULT NULL,
  `total_venta` decimal(11,2) DEFAULT NULL,
  `total_utilidad` decimal(11,2) DEFAULT NULL COMMENT 'suma de los porcentajes de ganancia de los productos del detalle',
  `enviado_sunat` char(1) COLLATE utf8_spanish_ci DEFAULT '0',
  `code_respuesta_sunat` varchar(5) COLLATE utf8_spanish_ci DEFAULT NULL,
  `descripcion_sunat_cdr` varchar(300) COLLATE utf8_spanish_ci DEFAULT NULL,
  `name_file_sunat` varchar(80) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hash_cdr` varchar(200) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hash_cpe` varchar(200) COLLATE utf8_spanish_ci DEFAULT NULL,
  `pagado` int(11) DEFAULT '1' COMMENT '1:pagado 0:credito',
  `anulado` char(1) COLLATE utf8_spanish_ci DEFAULT '0' COMMENT 'comunicacion de baja',
  `liquidado` int(11) DEFAULT '0' COMMENT 'indica si la venta ya se ha liquidado en el cierre de caja, si esta en 1 no se tomara en cuenta para los siguientes cierres de caja',
  `activo` int(11) DEFAULT '1',
  `eliminado` int(11) DEFAULT '0',
  `usuario_crea` bigint(20) DEFAULT NULL,
  `fecha_crea` datetime DEFAULT NULL,
  `ip_publica_crea` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `ip_local_crea` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `navegador_crea` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hostaname_crea` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `usuario_modifica` bigint(20) DEFAULT NULL,
  `fecha_modifica` datetime DEFAULT NULL,
  `ip_publica_modifica` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `ip_local_modifica` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `navegador_modifica` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hostaname_modifica` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `descuento` float(7,2) DEFAULT NULL,
  `ind_multifac` varchar(8) COLLATE utf8_spanish_ci DEFAULT 'n'
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish_ci;

--
-- Volcado de datos para la tabla `facturas`
--

INSERT INTO `facturas` (`id_fac`, `id_pventa`, `id_phabitacion`, `id_cliente`, `id_comprobante`, `id_serie_fk`, `id_local_caja`, `numero_documento`, `id_tipo_moneda`, `tipo_cambio`, `id_tipo_pago`, `name_cliente`, `flag_guia_remitente`, `id_gruia_remision`, `numero_guia_remitente_tmp`, `numero_guia_transportista`, `orden_compra`, `fecha_emision`, `fecha_vencimiento`, `observaciones`, `pais`, `igv`, `recibido`, `vuelto`, `total_exonerada`, `total_inafecta`, `total_gravada`, `total_igv`, `total_gratuita`, `total_venta`, `total_utilidad`, `enviado_sunat`, `code_respuesta_sunat`, `descripcion_sunat_cdr`, `name_file_sunat`, `hash_cdr`, `hash_cpe`, `pagado`, `anulado`, `liquidado`, `activo`, `eliminado`, `usuario_crea`, `fecha_crea`, `ip_publica_crea`, `ip_local_crea`, `navegador_crea`, `hostaname_crea`, `usuario_modifica`, `fecha_modifica`, `ip_publica_modifica`, `ip_local_modifica`, `navegador_modifica`, `hostaname_modifica`, `descuento`, `ind_multifac`) VALUES
(13, 27, NULL, 721, 2, 2, 13, '1', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-01', NULL, NULL, NULL, 0.00, NULL, NULL, 3.50, NULL, 0.00, 0.00, NULL, 3.50, NULL, '1', '0', 'La Boleta numero B001-1, ha sido aceptada', '20564517659-03-B001-1', 'lVX8XeY+6saUzB5ODW/jiia1PoE=', 'CHL8I5VlYg1SWPMMaQyU/CIK7/I=', 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(14, 28, NULL, 732, 1, 1, 13, '1', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-03', NULL, NULL, NULL, 0.00, NULL, NULL, 15.00, NULL, 0.00, 0.00, NULL, 15.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(15, NULL, 504, 732, 1, 1, 13, '2', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-03', NULL, NULL, NULL, 0.00, NULL, NULL, 60.00, NULL, 0.00, 0.00, NULL, 60.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(16, NULL, 497, 726, 3, 3, 13, '1', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-04', NULL, NULL, NULL, 0.00, NULL, NULL, 255.00, NULL, 0.00, 0.00, NULL, 255.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 's'),
(18, NULL, 498, 728, 1, 1, 13, '3', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-04', NULL, NULL, NULL, 0.00, NULL, NULL, 490.00, NULL, 0.00, 0.00, NULL, 490.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(19, NULL, 509, 736, 1, 1, 13, '4', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-06', NULL, NULL, NULL, 0.00, NULL, NULL, 150.00, NULL, 0.00, 0.00, NULL, 150.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(20, NULL, 506, 734, 1, 1, 13, '5', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-06', NULL, NULL, NULL, 0.00, NULL, NULL, 80.00, NULL, 0.00, 0.00, NULL, 80.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 's'),
(21, NULL, 505, 733, 1, 1, 13, '6', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-06', NULL, NULL, NULL, 0.00, NULL, NULL, 80.00, NULL, 0.00, 0.00, NULL, 80.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(22, NULL, 507, 735, 1, 1, 13, '7', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-06', NULL, NULL, NULL, 0.00, NULL, NULL, 100.00, NULL, 0.00, 0.00, NULL, 100.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(23, NULL, 510, 737, 1, 1, 13, '8', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-06', NULL, NULL, NULL, 0.00, NULL, NULL, 180.00, NULL, 0.00, 0.00, NULL, 180.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(24, NULL, 510, 737, 1, 1, 13, '9', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-06', NULL, NULL, NULL, 0.00, NULL, NULL, 180.00, NULL, 0.00, 0.00, NULL, 180.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(25, NULL, 511, 738, 1, 1, 13, '10', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-06', NULL, NULL, NULL, 0.00, NULL, NULL, 120.00, NULL, 0.00, 0.00, NULL, 120.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(26, 29, NULL, 740, 1, 1, 13, '11', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-06', NULL, NULL, NULL, 0.00, NULL, NULL, 40.00, NULL, 0.00, 0.00, NULL, 40.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(27, NULL, 513, 740, 1, 1, 13, '12', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-06', NULL, NULL, NULL, 0.00, NULL, NULL, 148.50, NULL, 0.00, 0.00, NULL, 148.50, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(31, NULL, 516, 729, 3, 3, 13, '6', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-06', NULL, NULL, NULL, 0.00, NULL, NULL, 650.00, NULL, 0.00, 0.00, NULL, 650.00, NULL, '0', '', '', '', '', '', 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(34, NULL, 521, 743, 1, 1, 13, '13', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 140.00, NULL, 0.00, 0.00, NULL, 140.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(35, NULL, 521, 743, 2, 2, 13, '2', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 140.00, NULL, 0.00, 0.00, NULL, 140.00, NULL, '0', '0000', 'CÃ³digo de Error: 0000 <br /> Web Service de Prueba SUNAT - Fuera de Servicio: <a href=\'https://e-beta.sunat.gob.pe:443/ol-ti-itcpfegem-beta/billService\' target=\'_blank\'>https://e-beta.sunat.gob.pe:443/ol-ti-itcpfegem-beta/billService</a>, Para validar la informaciÃ³n llamar al: *4000 (Desde Claro, ', '20564517659-03-B001-2', '', '', 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(37, NULL, 519, 741, 1, 1, 13, '15', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 120.00, NULL, 0.00, 0.00, NULL, 120.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(38, NULL, 522, 743, 2, 2, 13, '3', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 140.00, NULL, 0.00, 0.00, NULL, 140.00, NULL, '1', '0', 'La Boleta numero B001-3, ha sido aceptada', '20564517659-03-B001-3', 'jbtyC6Cp4Ml2Q4hqBfwoDXsb5ng=', '7DnpSUrZckcqRQerc01YgS3rpfI=', 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(39, NULL, 501, 731, 2, 2, 13, '4', NULL, NULL, '3', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 520.00, NULL, 0.00, 0.00, NULL, 520.00, NULL, '1', '0', 'La Boleta numero B001-4, ha sido aceptada', '20564517659-03-B001-4', 'cy4s3Pd2DA0/X0ObNyW2wjjyTFI=', '3HazKWhQfWotIH+h2IBh81NzMcg=', 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 20.00, 'n'),
(40, 30, NULL, 744, 1, 1, 13, '16', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 1.00, NULL, 0.00, 0.00, NULL, 1.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(41, NULL, 523, 744, 1, 1, 13, '17', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 109.10, NULL, 0.00, 0.00, NULL, 109.10, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 's'),
(42, NULL, 524, 744, 1, 1, 13, '18', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 230.10, NULL, 0.00, 0.00, NULL, 230.10, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(43, NULL, 524, 744, 1, 1, 13, '19', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 121.00, NULL, 0.00, 0.00, NULL, 121.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(44, NULL, 524, 744, 1, 1, 13, '20', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 230.10, NULL, 0.00, 0.00, NULL, 230.10, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(45, NULL, 524, 744, 1, 1, 13, '21', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 121.00, NULL, 0.00, 0.00, NULL, 121.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(46, 31, NULL, 745, 1, 1, 13, '22', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 1.00, NULL, 0.00, 0.00, NULL, 1.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(47, NULL, 525, 745, 1, 1, 13, '23', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-07', NULL, NULL, NULL, 0.00, NULL, NULL, 230.10, NULL, 0.00, 0.00, NULL, 230.10, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(48, 32, NULL, 745, 1, 1, 13, '24', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-08', NULL, NULL, NULL, 0.00, NULL, NULL, 1.00, NULL, 0.00, 0.00, NULL, 1.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(49, NULL, 528, 745, 1, 1, 13, '25', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-08', NULL, NULL, NULL, 0.00, NULL, NULL, 250.10, NULL, 0.00, 0.00, NULL, 250.10, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(50, 33, NULL, 738, 1, 1, 13, '26', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-08', NULL, NULL, NULL, 0.00, NULL, NULL, 4.00, NULL, 0.00, 0.00, NULL, 4.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(51, 34, NULL, 737, 1, 1, 13, '26', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-09', NULL, NULL, NULL, 0.00, NULL, NULL, 1.00, NULL, 0.00, 0.00, NULL, 1.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(52, NULL, 531, 737, 1, 1, 13, '27', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-09', NULL, NULL, NULL, 0.00, NULL, NULL, 33.90, NULL, 0.00, 0.00, NULL, 33.90, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(53, 35, NULL, 747, 1, 1, 13, '28', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-09', NULL, NULL, NULL, 0.00, NULL, NULL, 20.00, NULL, 0.00, 0.00, NULL, 20.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(54, NULL, 533, 750, 3, 3, 13, '3', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-10', NULL, NULL, NULL, 0.00, NULL, NULL, 90.00, NULL, 0.00, 0.00, NULL, 90.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 's'),
(55, NULL, 520, 742, 2, 2, 13, '5', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-10', NULL, NULL, NULL, 0.00, NULL, NULL, 400.00, NULL, 0.00, 0.00, NULL, 400.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(56, NULL, 532, 750, 1, 1, 13, '29', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-10', NULL, NULL, NULL, 0.00, NULL, NULL, 90.00, NULL, 0.00, 0.00, NULL, 90.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(57, NULL, 526, 746, 1, 1, 13, '30', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-11', NULL, NULL, NULL, 0.00, NULL, NULL, 280.00, NULL, 0.00, 0.00, NULL, 280.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(58, NULL, 527, 747, 1, 1, 13, '31', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-11', NULL, NULL, NULL, 0.00, NULL, NULL, 280.00, NULL, 0.00, 0.00, NULL, 280.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(59, NULL, 537, 753, 1, 1, 13, '32', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-11', NULL, NULL, NULL, 0.00, NULL, NULL, 100.00, NULL, 0.00, 0.00, NULL, 100.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 's'),
(60, NULL, 536, 752, 1, 1, 13, '33', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-11', NULL, NULL, NULL, 0.00, NULL, NULL, 100.00, NULL, 0.00, 0.00, NULL, 100.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(61, NULL, 534, 751, 1, 1, 13, '34', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-11', NULL, NULL, NULL, 0.00, NULL, NULL, 150.00, NULL, 0.00, 0.00, NULL, 150.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(62, NULL, 512, 739, 1, 1, 13, '35', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-11', NULL, NULL, NULL, 0.00, NULL, NULL, 400.00, NULL, 0.00, 0.00, NULL, 400.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(63, NULL, 530, 749, 1, 1, 13, '36', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-13', NULL, NULL, NULL, 0.00, NULL, NULL, 540.00, NULL, 0.00, 0.00, NULL, 540.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(64, NULL, 529, 748, 1, 1, 13, '37', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-13', NULL, NULL, NULL, 0.00, NULL, NULL, 400.00, NULL, 0.00, 0.00, NULL, 400.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(65, NULL, 541, 757, 1, 1, 13, '38', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-15', NULL, NULL, NULL, 0.00, NULL, NULL, 100.00, NULL, 0.00, 0.00, NULL, 100.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(66, NULL, 539, 755, 1, 1, 13, '39', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-15', NULL, NULL, NULL, 0.00, NULL, NULL, 100.00, NULL, 0.00, 0.00, NULL, 100.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(67, NULL, 543, 753, 1, 1, 13, '40', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-15', NULL, NULL, NULL, 0.00, NULL, NULL, 300.00, NULL, 0.00, 0.00, NULL, 300.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(68, NULL, 538, 754, 1, 1, 13, '41', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-15', NULL, NULL, NULL, 0.00, NULL, NULL, 240.00, NULL, 0.00, 0.00, NULL, 240.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(69, NULL, 545, 760, 1, 1, 13, '42', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-15', NULL, NULL, NULL, 0.00, NULL, NULL, 42.00, NULL, 0.00, 0.00, NULL, 42.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(70, NULL, 540, 756, 1, 1, 13, '43', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-15', NULL, NULL, NULL, 0.00, NULL, NULL, 240.10, NULL, 0.00, 0.00, NULL, 240.10, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(71, NULL, 542, 758, 1, 1, 13, '44', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-16', NULL, NULL, NULL, 0.00, NULL, NULL, 600.00, NULL, 0.00, 0.00, NULL, 600.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(72, 36, NULL, 740, 1, 1, 13, '45', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-16', NULL, NULL, NULL, 0.00, NULL, NULL, 2.00, NULL, 0.00, 0.00, NULL, 2.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(73, 37, NULL, 761, 1, 1, 13, '46', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-16', NULL, NULL, NULL, 0.00, NULL, NULL, 30.00, NULL, 0.00, 0.00, NULL, 30.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(74, 38, NULL, 762, 1, 1, 13, '47', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-17', NULL, NULL, NULL, 0.00, NULL, NULL, 2.00, NULL, 0.00, 0.00, NULL, 2.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(75, NULL, 547, 762, 1, 1, 13, '48', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-17', NULL, NULL, NULL, 0.00, NULL, NULL, 122.20, NULL, 0.00, 0.00, NULL, 122.20, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(76, NULL, 548, 763, 1, 1, 13, '49', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-19', NULL, NULL, NULL, 0.00, NULL, NULL, 110.00, NULL, 0.00, 0.00, NULL, 110.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(77, NULL, 551, 740, 1, 1, 13, '50', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-19', NULL, NULL, NULL, 0.00, NULL, NULL, 33.00, NULL, 0.00, 0.00, NULL, 33.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(78, NULL, 549, 764, 1, 1, 13, '51', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-21', NULL, NULL, NULL, 0.00, NULL, NULL, 427.40, NULL, 0.00, 0.00, NULL, 427.40, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(79, NULL, 552, 766, 1, 1, 13, '52', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-21', NULL, NULL, NULL, 0.00, NULL, NULL, 424.00, NULL, 0.00, 0.00, NULL, 424.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(80, NULL, 550, 765, 1, 1, 13, '53', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-21', NULL, NULL, NULL, 0.00, NULL, NULL, 271.60, NULL, 0.00, 0.00, NULL, 271.60, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(81, NULL, 544, 759, 1, 1, 13, '54', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-21', NULL, NULL, NULL, 0.00, NULL, NULL, 547.00, NULL, 0.00, 0.00, NULL, 547.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 's'),
(82, NULL, 546, 761, 1, 1, 13, '55', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-21', NULL, NULL, NULL, 0.00, NULL, NULL, 880.00, NULL, 0.00, 0.00, NULL, 880.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(83, NULL, 556, 770, 1, 1, 13, '56', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-22', NULL, NULL, NULL, 0.00, NULL, NULL, 140.00, NULL, 0.00, 0.00, NULL, 140.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 12.00, 'n'),
(84, 39, NULL, 758, 1, 1, 13, '57', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-23', NULL, NULL, NULL, 0.00, NULL, NULL, 6.50, NULL, 0.00, 0.00, NULL, 6.50, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(85, NULL, 554, 768, 1, 1, 13, '58', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-23', NULL, NULL, NULL, 0.00, NULL, NULL, 514.00, NULL, 0.00, 0.00, NULL, 514.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(86, NULL, 555, 769, 1, 1, 13, '59', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-23', NULL, NULL, NULL, 0.00, NULL, NULL, 230.00, NULL, 0.00, 0.00, NULL, 230.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(87, NULL, 561, 774, 1, 1, 13, '60', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-24', NULL, NULL, NULL, 0.00, NULL, NULL, 160.00, NULL, 0.00, 0.00, NULL, 160.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 's'),
(88, NULL, 560, 774, 1, 1, 13, '61', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-24', NULL, NULL, NULL, 0.00, NULL, NULL, 110.00, NULL, 0.00, 0.00, NULL, 110.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 40.00, 'n'),
(89, NULL, 559, 773, 1, 1, 13, '62', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-24', NULL, NULL, NULL, 0.00, NULL, NULL, 128.00, NULL, 0.00, 0.00, NULL, 128.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 's'),
(90, NULL, 558, 772, 1, 1, 13, '63', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-24', NULL, NULL, NULL, 0.00, NULL, NULL, 127.00, NULL, 0.00, 0.00, NULL, 127.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(91, NULL, 563, 775, 1, 1, 13, '64', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-24', NULL, NULL, NULL, 0.00, NULL, NULL, 94.60, NULL, 0.00, 0.00, NULL, 94.60, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(92, 40, NULL, 757, 1, 1, 13, '65', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-24', NULL, NULL, NULL, 0.00, NULL, NULL, 10.00, NULL, 0.00, 0.00, NULL, 10.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(93, NULL, 564, 776, 1, 1, 13, '66', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-25', NULL, NULL, NULL, 0.00, NULL, NULL, 100.00, NULL, 0.00, 0.00, NULL, 100.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(94, NULL, 562, 754, 1, 1, 13, '67', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-25', NULL, NULL, NULL, 0.00, NULL, NULL, 100.00, NULL, 0.00, 0.00, NULL, 100.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(95, NULL, 553, 767, 1, 1, 13, '68', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-25', NULL, NULL, NULL, 0.00, NULL, NULL, 480.00, NULL, 0.00, 0.00, NULL, 480.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(96, NULL, 567, 744, 1, 1, 13, '69', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-26', NULL, NULL, NULL, 0.00, NULL, NULL, 263.90, NULL, 0.00, 0.00, NULL, 263.90, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(97, NULL, 566, 777, 1, 1, 13, '70', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-27', NULL, NULL, NULL, 0.00, NULL, NULL, 160.00, NULL, 0.00, 0.00, NULL, 160.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 's'),
(98, NULL, 565, 777, 1, 1, 13, '71', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-27', NULL, NULL, NULL, 0.00, NULL, NULL, 200.00, NULL, 0.00, 0.00, NULL, 200.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(99, NULL, 568, 777, 1, 1, 13, '72', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-27', NULL, NULL, NULL, 0.00, NULL, NULL, 70.00, NULL, 0.00, 0.00, NULL, 70.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(100, NULL, 557, 771, 1, 1, 13, '73', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-27', NULL, NULL, NULL, 0.00, NULL, NULL, 800.00, NULL, 0.00, 0.00, NULL, 800.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(101, 41, NULL, 781, 3, 3, 14, '4', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-27', NULL, NULL, NULL, 0.00, NULL, NULL, 1.00, NULL, 0.00, 0.00, NULL, 1.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(102, 42, NULL, 714, 1, 1, 14, '74', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-28', NULL, NULL, NULL, 0.00, NULL, NULL, 1.00, NULL, 0.00, 0.00, NULL, 1.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(103, NULL, 573, 781, 3, 3, 14, '5', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-29', NULL, NULL, NULL, 0.00, NULL, NULL, 300.00, NULL, 0.00, 0.00, NULL, 300.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(104, NULL, 569, 778, 1, 1, 14, '75', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-29', NULL, NULL, NULL, 0.00, NULL, NULL, 240.00, NULL, 0.00, 0.00, NULL, 240.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 80.00, 'n'),
(105, NULL, 572, 781, 3, 3, 14, '6', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2021-09-29', NULL, NULL, NULL, 0.00, NULL, NULL, 301.00, NULL, 0.00, 0.00, NULL, 301.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(106, NULL, 575, 783, 1, 1, 14, '76', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-10-01', NULL, NULL, NULL, 0.00, NULL, NULL, 200.00, NULL, 0.00, 0.00, NULL, 200.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(107, NULL, 576, 778, 1, 1, 14, '77', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-10-01', NULL, NULL, NULL, 0.00, NULL, NULL, 80.00, NULL, 0.00, 0.00, NULL, 80.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(108, NULL, 577, 784, 1, 1, 14, '78', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2021-10-02', NULL, NULL, NULL, 0.00, NULL, NULL, 120.00, NULL, 0.00, 0.00, NULL, 120.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 12, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(109, NULL, 579, 785, 1, 1, 14, '79', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2021-10-02', NULL, NULL, NULL, 0.00, NULL, NULL, 120.00, NULL, 0.00, 0.00, NULL, 120.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(110, NULL, 586, 791, 1, 1, 14, '80', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-01', NULL, NULL, NULL, 0.00, NULL, NULL, 144.00, NULL, 0.00, 0.00, NULL, 144.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(111, NULL, 586, 791, 1, 1, 14, '81', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-01', NULL, NULL, NULL, 0.00, NULL, NULL, 129.00, NULL, 0.00, 0.00, NULL, 129.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(112, NULL, 588, 794, 1, 1, 14, '82', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-02', NULL, NULL, NULL, 0.00, NULL, NULL, 150.00, NULL, 0.00, 0.00, NULL, 150.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(113, 43, NULL, 740, 1, 1, 15, '83', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-03', NULL, NULL, NULL, 0.00, NULL, NULL, 11.00, NULL, 0.00, 0.00, NULL, 11.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(114, NULL, 590, 798, 1, 1, 16, '84', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-03', NULL, NULL, NULL, 0.00, NULL, NULL, 150.00, NULL, 0.00, 0.00, NULL, 150.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(115, 44, NULL, 803, 1, 1, 17, '85', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-03', NULL, NULL, NULL, 0.00, NULL, NULL, 1.00, NULL, 0.00, 0.00, NULL, 1.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(116, 45, NULL, 740, 1, 1, 18, '86', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-03', NULL, NULL, NULL, 0.00, NULL, NULL, 1.00, NULL, 0.00, 0.00, NULL, 1.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(117, NULL, 594, 805, 1, 1, 18, '87', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-04', NULL, NULL, NULL, 0.00, NULL, NULL, 120.00, NULL, 0.00, 0.00, NULL, 120.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 's'),
(118, NULL, 595, 807, 1, 1, 18, '88', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-04', NULL, NULL, NULL, 0.00, NULL, NULL, 120.00, NULL, 0.00, 0.00, NULL, 120.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 's'),
(119, NULL, 596, 811, 1, 1, 18, '89', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-04', NULL, NULL, NULL, 0.00, NULL, NULL, 130.00, NULL, 0.00, 0.00, NULL, 130.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(120, NULL, 600, 778, 1, 1, 21, '90', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-05', NULL, NULL, NULL, 0.00, NULL, NULL, 80.00, NULL, 0.00, 0.00, NULL, 80.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(121, NULL, 599, 816, 1, 1, 21, '91', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-05', NULL, NULL, NULL, 0.00, NULL, NULL, 150.00, NULL, 0.00, 0.00, NULL, 150.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(122, NULL, 591, 801, 1, 1, 21, '92', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-05', NULL, NULL, NULL, 0.00, NULL, NULL, 450.00, NULL, 0.00, 0.00, NULL, 450.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(123, NULL, 591, 801, 1, 1, 21, '93', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-05', NULL, NULL, NULL, 0.00, NULL, NULL, 24.50, NULL, 0.00, 0.00, NULL, 24.50, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(124, NULL, 593, 803, 1, 1, 24, '94', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-06', NULL, NULL, NULL, 0.00, NULL, NULL, 361.00, NULL, 0.00, 0.00, NULL, 361.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(125, NULL, 593, 803, 1, 1, 24, '95', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-06', NULL, NULL, NULL, 0.00, NULL, NULL, 361.00, NULL, 0.00, 0.00, NULL, 361.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(126, NULL, 593, 803, 1, 1, 24, '96', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-06', NULL, NULL, NULL, 0.00, NULL, NULL, 361.00, NULL, 0.00, 0.00, NULL, 361.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(127, NULL, 593, 803, 1, 1, 24, '97', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-06', NULL, NULL, NULL, 0.00, NULL, NULL, 361.00, NULL, 0.00, 0.00, NULL, 361.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(128, NULL, 592, 802, 1, 1, 24, '98', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-06', NULL, NULL, NULL, 0.00, NULL, NULL, 450.00, NULL, 0.00, 0.00, NULL, 450.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(129, NULL, 587, 793, 1, 1, 24, '99', NULL, NULL, '2', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-06', NULL, NULL, NULL, 0.00, NULL, NULL, 600.00, NULL, 0.00, 0.00, NULL, 600.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(130, 46, NULL, 740, 1, 1, 25, '100', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-06', NULL, NULL, NULL, 0.00, NULL, NULL, 2.00, NULL, 0.00, 0.00, NULL, 2.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(131, NULL, 601, 778, 1, 1, 25, '101', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-07', NULL, NULL, NULL, 0.00, NULL, NULL, 80.00, NULL, 0.00, 0.00, NULL, 80.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(132, 47, NULL, 740, 1, 1, 29, '102', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-08', NULL, NULL, NULL, 0.00, NULL, NULL, 2.00, NULL, 0.00, 0.00, NULL, 2.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(133, 48, NULL, 740, 1, 1, 31, '103', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-09', NULL, NULL, NULL, 0.00, NULL, NULL, 3.00, NULL, 0.00, 0.00, NULL, 3.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(134, NULL, 608, 828, 1, 1, 32, '104', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-09', NULL, NULL, NULL, 0.00, NULL, NULL, 120.00, NULL, 0.00, 0.00, NULL, 120.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(135, NULL, 607, 826, 1, 1, 32, '105', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-09', NULL, NULL, NULL, 0.00, NULL, NULL, 170.00, NULL, 0.00, 0.00, NULL, 170.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(136, NULL, 597, 813, 1, 1, 32, '106', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-09', NULL, NULL, NULL, 0.00, NULL, NULL, 700.00, NULL, 0.00, 0.00, NULL, 700.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(137, NULL, 598, 815, 1, 1, 32, '107', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-09', NULL, NULL, NULL, 0.00, NULL, NULL, 700.00, NULL, 0.00, 0.00, NULL, 700.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(138, NULL, 589, 797, 1, 1, 33, '108', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-10', NULL, NULL, NULL, 0.00, NULL, NULL, 800.00, NULL, 0.00, 0.00, NULL, 800.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(139, NULL, 609, 830, 1, 1, 33, '109', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-10', NULL, NULL, NULL, 0.00, NULL, NULL, 140.00, NULL, 0.00, 0.00, NULL, 140.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(140, NULL, 606, 823, 1, 1, 35, '110', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-11', NULL, NULL, NULL, 0.00, NULL, NULL, 450.00, NULL, 0.00, 0.00, NULL, 450.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(141, NULL, 605, 821, 1, 1, 35, '111', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-12', NULL, NULL, NULL, 0.00, NULL, NULL, 480.00, NULL, 0.00, 0.00, NULL, 480.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(142, NULL, 602, 818, 3, 1, 35, '112', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-12', NULL, NULL, NULL, 0.00, NULL, NULL, 300.00, NULL, 0.00, 0.00, NULL, 300.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(143, NULL, 612, 832, 1, 1, 36, '113', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-12', NULL, NULL, NULL, 0.00, NULL, NULL, 120.00, NULL, 0.00, 0.00, NULL, 120.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(144, 49, NULL, 740, 1, 1, 37, '114', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-13', NULL, NULL, NULL, 0.00, NULL, NULL, 1.00, NULL, 0.00, 0.00, NULL, 1.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(145, NULL, 614, 834, 1, 1, 38, '115', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-13', NULL, NULL, NULL, 0.00, NULL, NULL, 120.00, NULL, 0.00, 0.00, NULL, 120.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(146, NULL, 613, 833, 1, 1, 38, '116', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-13', NULL, NULL, NULL, 0.00, NULL, NULL, 120.00, NULL, 0.00, 0.00, NULL, 120.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(147, NULL, 615, 835, 1, 1, 38, '117', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-13', NULL, NULL, NULL, 0.00, NULL, NULL, 70.00, NULL, 0.00, 0.00, NULL, 70.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 70.00, 'n'),
(148, NULL, 616, 818, 3, 1, 39, '118', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-14', NULL, NULL, NULL, 0.00, NULL, NULL, 70.00, NULL, 0.00, 0.00, NULL, 70.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(149, 50, NULL, 832, 1, 1, 39, '119', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-14', NULL, NULL, NULL, 0.00, NULL, NULL, 14.00, NULL, 0.00, 0.00, NULL, 14.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(150, NULL, 617, 832, 1, 1, 39, '120', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-14', NULL, NULL, NULL, 0.00, NULL, NULL, 134.00, NULL, 0.00, 0.00, NULL, 134.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(151, NULL, 617, 832, 1, 1, 39, '121', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-14', NULL, NULL, NULL, 0.00, NULL, NULL, 134.00, NULL, 0.00, 0.00, NULL, 134.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(152, NULL, 617, 832, 1, 1, 39, '122', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-14', NULL, NULL, NULL, 0.00, NULL, NULL, 134.00, NULL, 0.00, 0.00, NULL, 134.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(153, NULL, 617, 832, 1, 1, 39, '123', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-14', NULL, NULL, NULL, 0.00, NULL, NULL, 134.00, NULL, 0.00, 0.00, NULL, 134.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(154, NULL, 617, 832, 1, 1, 39, '124', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-14', NULL, NULL, NULL, 0.00, NULL, NULL, 134.00, NULL, 0.00, 0.00, NULL, 134.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(155, NULL, 617, 832, 1, 1, 39, '125', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-14', NULL, NULL, NULL, 0.00, NULL, NULL, 134.00, NULL, 0.00, 0.00, NULL, 134.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(156, NULL, 610, 831, 3, 3, 40, '7', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-25', NULL, NULL, NULL, 0.00, NULL, NULL, 340.00, NULL, 0.00, 0.00, NULL, 340.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 11, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(157, NULL, 618, 836, 1, 1, 40, '126', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-01-25', NULL, NULL, NULL, 0.00, NULL, NULL, 90.00, NULL, 0.00, 0.00, NULL, 90.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 11, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(158, 51, NULL, 832, 3, 3, 42, '8', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-03-07', NULL, NULL, NULL, 0.00, NULL, NULL, 3.50, NULL, 0.00, 0.00, NULL, 3.50, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(159, 52, NULL, 721, 1, 1, 42, '127', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-03-21', NULL, NULL, NULL, 0.00, NULL, NULL, 3.50, NULL, 0.00, 0.00, NULL, 3.50, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n'),
(160, NULL, 639, 721, 2, 2, 42, '6', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-03-21', NULL, NULL, NULL, 0.00, NULL, NULL, 363.50, NULL, 0.00, 0.00, NULL, 363.50, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(161, NULL, 639, 721, 2, 2, 42, '7', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-03-21', NULL, NULL, NULL, 0.00, NULL, NULL, 363.50, NULL, 0.00, 0.00, NULL, 363.50, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(162, NULL, 639, 721, 2, 1, 42, '128', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-03-21', NULL, NULL, NULL, 0.00, NULL, NULL, 363.50, NULL, 0.00, 0.00, NULL, 363.50, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(163, NULL, 639, 721, 2, 1, 42, '129', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-03-21', NULL, NULL, NULL, 0.00, NULL, NULL, 363.50, NULL, 0.00, 0.00, NULL, 363.50, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(164, NULL, 639, 721, 1, 1, 42, '130', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-03-21', NULL, NULL, NULL, 0.00, NULL, NULL, 363.50, NULL, 0.00, 0.00, NULL, 363.50, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(165, NULL, 639, 721, 1, 1, 42, '131', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-03-21', NULL, NULL, NULL, 0.00, NULL, NULL, 363.50, NULL, 0.00, 0.00, NULL, 363.50, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'n'),
(166, 53, NULL, 727, 3, 3, 42, '9', NULL, NULL, '1', NULL, '0', NULL, NULL, NULL, NULL, '2022-03-21', NULL, NULL, NULL, 0.00, NULL, NULL, 7.00, NULL, 0.00, 0.00, NULL, 7.00, NULL, '0', NULL, NULL, NULL, NULL, NULL, 1, '0', 0, 1, 0, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'n');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `factura_detalle`
--

CREATE TABLE `factura_detalle` (
  `id` int(11) NOT NULL,
  `id_factura` int(11) NOT NULL,
  `id_producto` int(11) DEFAULT NULL,
  `id_operacion` int(11) DEFAULT NULL,
  `id_venta` int(11) DEFAULT NULL,
  `cantidad` int(11) DEFAULT NULL,
  `precio` double DEFAULT NULL,
  `subtotal` double NOT NULL,
  `total_igv` double NOT NULL,
  `total` double NOT NULL,
  `tipo_operacion` int(11) NOT NULL DEFAULT '1',
  `fecha_creada` datetime DEFAULT NULL,
  `id_caja` int(11) DEFAULT NULL,
  `id_usuario` int(11) DEFAULT NULL,
  `id_tipopago` int(11) DEFAULT NULL,
  `id_tipo_igv` int(11) NOT NULL,
  `id_clase` int(11) DEFAULT NULL,
  `descripcion_mod` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Volcado de datos para la tabla `factura_detalle`
--

INSERT INTO `factura_detalle` (`id`, `id_factura`, `id_producto`, `id_operacion`, `id_venta`, `cantidad`, `precio`, `subtotal`, `total_igv`, `total`, `tipo_operacion`, `fecha_creada`, `id_caja`, `id_usuario`, `id_tipopago`, `id_tipo_igv`, `id_clase`, `descripcion_mod`) VALUES
(123, 13, 43, 0, 27, 1, 3.5, 3.5, 0, 3.5, 1, '2021-09-01 15:24:11', 13, 2, 1, 20, NULL, ''),
(124, 15, 87, 504, 28, 1, 15, 15, 0, 15, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, ''),
(125, 15, 69, 504, 0, 1, 30, 30, 0, 30, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(126, 16, 57, 497, 0, 3, 85, 255, 0, 255, 1, '0000-00-00 00:00:00', 13, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(128, 18, 61, 498, 0, 3, 160, 480, 0, 480, 1, '0000-00-00 00:00:00', 13, 2, 1, 20, NULL, 'HABITACION TRIPLE'),
(129, 19, 62, 509, 0, 1, 150, 150, 0, 150, 1, '0000-00-00 00:00:00', 13, 8, 2, 20, NULL, 'HABITACION MATRIMONIAL'),
(130, 20, 64, 506, 0, 1, 80, 80, 0, 80, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(131, 21, 65, 505, 0, 1, 80, 80, 0, 80, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(132, 22, 69, 507, 0, 1, 100, 100, 0, 100, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION DOBLE'),
(133, 24, 52, 510, 0, 1, 180, 180, 0, 180, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION TRIPLE'),
(134, 24, 52, 510, 0, 1, 180, 180, 0, 180, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION TRIPLE'),
(135, 25, 67, 511, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(136, 27, 73, 513, 29, 4, 10, 40, 0, 40, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, ''),
(137, 27, 52, 513, 0, 1, 100, 100, 0, 100, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(141, 31, 52, 516, 0, 6, 100, 600, 0, 600, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(147, 37, 70, 519, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(148, 38, 69, 522, 0, 1, 140, 140, 0, 140, 1, '0000-00-00 00:00:00', 13, 8, 2, 20, NULL, 'HABITACION MATRIMONIAL'),
(149, 39, 63, 501, 0, 4, 130, 520, 0, 520, 1, '0000-00-00 00:00:00', 13, 8, 3, 20, NULL, 'HABITACION DOBLE'),
(150, 45, 100, 524, 30, 1, 1, 1, 0, 1, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, ''),
(151, 41, 53, 523, 0, 1, 100, 100, 0, 100, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(152, 45, 54, 524, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(153, 45, 54, 524, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(154, 45, 54, 524, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(155, 45, 54, 524, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(156, 47, 100, 525, 31, 1, 1, 1, 0, 1, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, ''),
(157, 47, 53, 525, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(158, 49, 100, 528, 32, 1, 1, 1, 0, 1, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, ''),
(159, 49, 52, 528, 0, 1, 180, 180, 0, 180, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION TRIPLE'),
(160, 50, 86, 0, 33, 1, 4, 4, 0, 4, 1, '2021-09-08 08:51:09', 13, 8, 1, 20, NULL, ''),
(161, 52, 100, 531, 34, 1, 1, 1, 0, 1, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, ''),
(162, 52, 69, 531, 0, 1, 30, 30, 0, 30, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'ADICIONAL'),
(163, 53, 73, 0, 35, 1, 10, 10, 0, 10, 1, '2021-09-09 15:01:27', 13, 8, 1, 20, NULL, ''),
(164, 53, 69, 0, 35, 1, 10, 10, 0, 10, 1, '2021-09-09 15:01:27', 13, 8, 1, 20, NULL, ''),
(165, 54, 69, 533, 0, 1, 90, 90, 0, 90, 1, '0000-00-00 00:00:00', 13, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(166, 55, 62, 520, 0, 4, 100, 400, 0, 400, 1, '0000-00-00 00:00:00', 13, 8, 2, 20, NULL, 'HABITACION SIMPLE '),
(167, 56, 57, 532, 0, 1, 90, 90, 0, 90, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(168, 57, 64, 526, 0, 4, 70, 280, 0, 280, 1, '0000-00-00 00:00:00', 13, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(169, 58, 51, 527, 0, 4, 70, 280, 0, 280, 1, '0000-00-00 00:00:00', 13, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(170, 59, 69, 537, 0, 1, 100, 100, 0, 100, 1, '0000-00-00 00:00:00', 13, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(171, 60, 57, 536, 0, 1, 100, 100, 0, 100, 1, '0000-00-00 00:00:00', 13, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(172, 61, 68, 534, 0, 1, 150, 150, 0, 150, 1, '0000-00-00 00:00:00', 13, 2, 1, 20, NULL, 'HABITACION TRIPLE'),
(173, 62, 67, 512, 0, 5, 80, 400, 0, 400, 1, '0000-00-00 00:00:00', 13, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(174, 63, 63, 530, 0, 4, 135, 540, 0, 540, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION DOBLE'),
(175, 64, 70, 529, 0, 4, 100, 400, 0, 400, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(176, 65, 70, 541, 0, 1, 100, 100, 0, 100, 1, '0000-00-00 00:00:00', 13, 8, 2, 20, NULL, 'HABITACION SIMPLE '),
(177, 66, 69, 539, 0, 1, 100, 100, 0, 100, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(178, 67, 57, 543, 0, 3, 100, 300, 0, 300, 1, '0000-00-00 00:00:00', 13, 8, 2, 20, NULL, 'HABITACION SIMPLE '),
(179, 68, 64, 538, 0, 2, 120, 240, 0, 240, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION DOBLE'),
(180, 69, 51, 545, 0, 1, 42, 42, 0, 42, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(181, 70, 67, 540, 0, 2, 120, 240, 0, 240, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(182, 71, 68, 542, 0, 4, 150, 600, 0, 600, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION TRIPLE'),
(183, 72, 118, 0, 36, 2, 1, 2, 0, 2, 1, '2021-09-16 11:56:52', 13, 8, 1, 20, NULL, ''),
(184, 82, 84, 546, 37, 3, 10, 30, 0, 30, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, ''),
(185, 75, 118, 547, 38, 2, 1, 2, 0, 2, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, ''),
(186, 75, 67, 547, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(187, 76, 69, 548, 0, 1, 110, 110, 0, 110, 1, '0000-00-00 00:00:00', 13, 8, 2, 20, NULL, 'HABITACION SIMPLE '),
(188, 77, 51, 551, 0, 1, 33, 33, 0, 33, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(189, 78, 67, 549, 0, 4, 100, 400, 0, 400, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(190, 79, 68, 552, 0, 2, 160, 320, 0, 320, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION TRIPLE'),
(191, 80, 62, 550, 0, 2, 135, 270, 0, 270, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(192, 81, 57, 544, 0, 6, 90, 540, 0, 540, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(193, 82, 64, 546, 0, 5, 160, 800, 0, 800, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION TRIPLE'),
(194, 83, 65, 556, 0, 1, 140, 140, 0, 140, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION DOBLE'),
(195, 84, 45, 0, 39, 1, 5, 5, 0, 5, 1, '2021-09-23 13:12:07', 13, 8, 1, 20, NULL, ''),
(196, 84, 111, 0, 39, 1, 1.5, 1.5, 0, 1.5, 1, '2021-09-23 13:12:07', 13, 8, 1, 20, NULL, ''),
(197, 85, 69, 554, 0, 5, 100, 500, 0, 500, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(198, 86, 57, 555, 0, 1, 110, 110, 0, 110, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(199, 87, 69, 561, 0, 1, 160, 160, 0, 160, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION TRIPLE'),
(200, 88, 66, 560, 0, 1, 110, 110, 0, 110, 1, '0000-00-00 00:00:00', 13, 8, 2, 20, NULL, 'HABITACION MATRIMONIAL'),
(201, 89, 64, 559, 0, 1, 128, 128, 0, 128, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION DOBLE'),
(202, 90, 63, 558, 0, 1, 127, 127, 0, 127, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION DOBLE'),
(203, 91, 57, 563, 0, 1, 94, 94, 0, 94, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(204, 92, 85, 0, 40, 1, 10, 10, 0, 10, 1, '2021-09-24 12:29:35', 13, 8, 1, 20, NULL, ''),
(205, 93, 69, 564, 0, 1, 100, 100, 0, 100, 1, '0000-00-00 00:00:00', 13, 10, 1, 20, NULL, 'HABITACION SIMPLE '),
(206, 94, 67, 562, 0, 1, 100, 100, 0, 100, 1, '0000-00-00 00:00:00', 13, 10, 1, 20, NULL, 'HABITACION SIMPLE '),
(207, 95, 70, 553, 0, 6, 80, 480, 0, 480, 1, '0000-00-00 00:00:00', 13, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(208, 96, 51, 567, 0, 1, 156, 156, 0, 156, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(209, 97, 64, 566, 0, 1, 160, 160, 0, 160, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION TRIPLE'),
(210, 98, 62, 565, 0, 1, 130, 130, 0, 130, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(211, 99, 51, 568, 0, 1, 70, 70, 0, 70, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION SIMPLE '),
(212, 100, 68, 557, 0, 5, 160, 800, 0, 800, 1, '0000-00-00 00:00:00', 13, 8, 1, 20, NULL, 'HABITACION TRIPLE'),
(213, 105, 118, 572, 41, 1, 1, 1, 0, 1, 1, '2021-09-27 22:26:22', 14, 10, 1, 20, NULL, ''),
(214, 102, 118, 0, 42, 1, 1, 1, 0, 1, 1, '2021-09-28 09:25:09', 14, 8, 1, 20, NULL, ''),
(215, 103, 67, 573, 0, 2, 150, 300, 0, 300, 1, '0000-00-00 00:00:00', 14, 10, 2, 20, NULL, 'HABITACION SIMPLE '),
(216, 104, 57, 569, 0, 3, 80, 240, 0, 240, 1, '0000-00-00 00:00:00', 14, 10, 1, 20, NULL, 'HABITACION SIMPLE '),
(217, 105, 62, 572, 0, 2, 150, 300, 0, 300, 1, '0000-00-00 00:00:00', 14, 10, 2, 20, NULL, 'HABITACION SIMPLE '),
(218, 106, 67, 575, 0, 2, 100, 200, 0, 200, 1, '0000-00-00 00:00:00', 14, 10, 1, 20, NULL, 'HABITACION SIMPLE '),
(219, 107, 70, 576, 0, 1, 80, 80, 0, 80, 1, '0000-00-00 00:00:00', 14, 10, 1, 20, NULL, 'HABITACION SIMPLE '),
(220, 108, 69, 577, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 14, 12, 1, 20, NULL, 'HABITACION SIMPLE '),
(221, 109, 67, 579, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 14, 10, 2, 20, NULL, 'HABITACION SIMPLE '),
(222, 110, 91, 586, 0, 1, 144, 144, 0, 144, 1, '0000-00-00 00:00:00', 14, 10, 2, 20, NULL, 'HABITACION SIMPLE '),
(223, 112, 90, 588, 0, 1, 150, 150, 0, 150, 1, '0000-00-00 00:00:00', 14, 2, 1, 20, NULL, 'HABITACION TRIPLE'),
(224, 113, 118, 0, 43, 11, 1, 11, 0, 11, 1, '2022-01-03 06:59:09', 15, 10, 1, 20, NULL, ''),
(225, 114, 83, 590, 0, 1, 150, 150, 0, 150, 1, '0000-00-00 00:00:00', 16, 2, 1, 20, NULL, 'HABITACION DOBLE'),
(226, 126, 118, 593, 44, 1, 1, 1, 0, 1, 1, '2022-01-03 16:51:45', 17, 9, 1, 20, NULL, ''),
(227, 116, 118, 0, 45, 1, 1, 1, 0, 1, 1, '2022-01-03 20:47:05', 18, 10, 1, 20, NULL, ''),
(228, 117, 89, 594, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 18, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(229, 118, 92, 595, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 18, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(230, 119, 83, 596, 0, 1, 130, 130, 0, 130, 1, '0000-00-00 00:00:00', 18, 10, 1, 20, NULL, 'HABITACION DOBLE'),
(231, 120, 89, 600, 0, 1, 80, 80, 0, 80, 1, '0000-00-00 00:00:00', 21, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(232, 121, 83, 599, 0, 1, 150, 150, 0, 150, 1, '0000-00-00 00:00:00', 21, 2, 1, 20, NULL, 'HABITACION TRIPLE'),
(233, 122, 88, 591, 0, 2, 150, 300, 0, 300, 1, '0000-00-00 00:00:00', 21, 2, 1, 20, NULL, 'HABITACION DOBLE'),
(234, 126, 91, 593, 0, 3, 120, 360, 0, 360, 1, '0000-00-00 00:00:00', 24, 2, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(235, 126, 91, 593, 0, 3, 120, 360, 0, 360, 1, '0000-00-00 00:00:00', 24, 2, 1, 20, NULL, 'HABITACION MATRIMONIAL'),
(236, 128, 90, 592, 0, 3, 150, 450, 0, 450, 1, '0000-00-00 00:00:00', 24, 2, 1, 20, NULL, 'HABITACION DOBLE'),
(237, 129, 84, 587, 0, 4, 120, 480, 0, 480, 1, '0000-00-00 00:00:00', 24, 2, 2, 20, NULL, 'HABITACION MATRIMONIAL'),
(238, 130, 118, 0, 46, 2, 1, 2, 0, 2, 1, '2022-01-07 00:51:11', 25, 10, 1, 20, NULL, ''),
(239, 131, 92, 601, 0, 1, 80, 80, 0, 80, 1, '0000-00-00 00:00:00', 25, 10, 1, 20, NULL, 'HABITACION SIMPLE '),
(240, 132, 118, 0, 47, 2, 1, 2, 0, 2, 1, '2022-01-09 00:07:56', 29, 10, 1, 20, NULL, ''),
(241, 133, 118, 0, 48, 3, 1, 3, 0, 3, 1, '2022-01-09 17:29:26', 31, 9, 1, 20, NULL, ''),
(242, 134, 91, 608, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 32, 10, 1, 20, NULL, 'HABITACION SIMPLE '),
(243, 135, 90, 607, 0, 1, 170, 170, 0, 170, 1, '0000-00-00 00:00:00', 32, 10, 1, 20, NULL, 'HABITACION TRIPLE'),
(244, 136, 85, 597, 0, 5, 140, 700, 0, 700, 1, '0000-00-00 00:00:00', 32, 10, 1, 20, NULL, 'HABITACION DOBLE'),
(245, 137, 86, 598, 0, 5, 140, 700, 0, 700, 1, '0000-00-00 00:00:00', 32, 10, 1, 20, NULL, 'HABITACION DOBLE'),
(246, 138, 87, 589, 0, 6, 100, 600, 0, 600, 1, '0000-00-00 00:00:00', 33, 2, 1, 20, NULL, 'HABITACION DOBLE'),
(247, 139, 91, 609, 0, 1, 140, 140, 0, 140, 1, '0000-00-00 00:00:00', 33, 2, 1, 20, NULL, 'HABITACION DOBLE'),
(248, 140, 88, 606, 0, 2, 150, 300, 0, 300, 1, '0000-00-00 00:00:00', 35, 2, 1, 20, NULL, 'HABITACION DOBLE'),
(249, 141, 83, 605, 0, 4, 120, 480, 0, 480, 1, '0000-00-00 00:00:00', 35, 10, 1, 20, NULL, 'HABITACION SIMPLE '),
(250, 142, 89, 602, 0, 2, 100, 200, 0, 200, 1, '0000-00-00 00:00:00', 35, 10, 1, 20, NULL, 'HABITACION DOBLE'),
(251, 143, 87, 612, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 36, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(252, 144, 118, 0, 49, 1, 1, 1, 0, 1, 1, '2022-01-13 07:04:40', 37, 10, 1, 20, NULL, ''),
(253, 145, 92, 614, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 38, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(254, 146, 91, 613, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 38, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(255, 147, 72, 615, 0, 1, 70, 70, 0, 70, 1, '0000-00-00 00:00:00', 38, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(256, 148, 89, 616, 0, 1, 70, 70, 0, 70, 1, '0000-00-00 00:00:00', 39, 10, 1, 20, NULL, 'HABITACION SIMPLE '),
(257, 154, 63, 617, 50, 1, 10, 10, 0, 10, 1, '0000-00-00 00:00:00', 39, 2, 1, 20, NULL, ''),
(258, 154, 86, 617, 50, 1, 4, 4, 0, 4, 1, '0000-00-00 00:00:00', 39, 2, 1, 20, NULL, ''),
(259, 154, 72, 617, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 39, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(260, 154, 72, 617, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 39, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(261, 154, 72, 617, 0, 1, 120, 120, 0, 120, 1, '0000-00-00 00:00:00', 39, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(262, 156, 86, 610, 0, -1, 140, -140, 0, -140, 1, '0000-00-00 00:00:00', 40, 11, 1, 20, NULL, ''),
(263, 156, 84, 610, 0, 2, 100, 200, 0, 200, 1, '0000-00-00 00:00:00', 40, 11, 1, 20, NULL, ''),
(264, 157, 91, 618, 0, 1, 90, 90, 0, 90, 1, '0000-00-00 00:00:00', 40, 11, 1, 20, NULL, 'HABITACION SIMPLE '),
(265, 158, 42, 637, 51, 1, 3.5, 3.5, 0, 3.5, 1, '2022-03-07 12:20:34', 42, 2, 1, 20, NULL, ''),
(266, 164, 42, 639, 52, 1, 3.5, 3.5, 0, 3.5, 1, '0000-00-00 00:00:00', 42, 2, 1, 20, NULL, ''),
(267, 164, 72, 639, 0, 3, 120, 360, 0, 360, 1, '0000-00-00 00:00:00', 42, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(268, 164, 72, 639, 0, 3, 120, 360, 0, 360, 1, '0000-00-00 00:00:00', 42, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(269, 164, 72, 639, 0, 3, 120, 360, 0, 360, 1, '0000-00-00 00:00:00', 42, 2, 1, 20, NULL, 'HABITACION SIMPLE '),
(270, 166, 42, 0, 53, 2, 3.5, 7, 0, 7, 1, '2022-03-21 16:46:20', 42, 2, 1, 20, NULL, '');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `fac_nota_credito`
--

CREATE TABLE `fac_nota_credito` (
  `id_nota_credito` bigint(20) NOT NULL,
  `id_cliente` bigint(20) DEFAULT NULL COMMENT 'cliente que usa el app',
  `id_tipo_documento` int(11) DEFAULT NULL COMMENT 'serie del comprobante',
  `numero_documento` varchar(15) COLLATE utf8_spanish_ci DEFAULT NULL,
  `id_tipo_nota_credito` char(2) COLLATE utf8_spanish_ci DEFAULT NULL,
  `id_venta` bigint(20) DEFAULT NULL COMMENT 'documento de venta afectado',
  `fecha_emision` date DEFAULT NULL,
  `motivo` text COLLATE utf8_spanish_ci,
  `igv` decimal(8,2) DEFAULT NULL,
  `total_gravada` decimal(11,2) DEFAULT NULL,
  `total_igv` decimal(11,2) DEFAULT NULL,
  `total_nota_credito` decimal(11,2) DEFAULT NULL,
  `enviado_sunat` char(1) COLLATE utf8_spanish_ci DEFAULT '0',
  `code_respuesta_sunat` varchar(5) COLLATE utf8_spanish_ci DEFAULT NULL,
  `descripcion_sunat_cdr` varchar(300) COLLATE utf8_spanish_ci DEFAULT NULL,
  `name_file_sunat` varchar(80) COLLATE utf8_spanish_ci DEFAULT NULL,
  `anulado` char(1) COLLATE utf8_spanish_ci DEFAULT '0' COMMENT 'comunicacion de baja',
  `hash_cdr` varchar(150) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hash_cpe` varchar(150) COLLATE utf8_spanish_ci DEFAULT NULL,
  `activo` int(11) DEFAULT '1',
  `eliminado` int(11) DEFAULT '0',
  `usuario_crea` bigint(20) DEFAULT NULL,
  `fecha_crea` datetime DEFAULT NULL,
  `ip_publica_crea` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `ip_local_crea` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `navegador_crea` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hostaname_crea` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `usuario_modifica` bigint(20) DEFAULT NULL,
  `fecha_modifica` datetime DEFAULT NULL,
  `ip_publica_modifica` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `ip_local_modifica` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `navegador_modifica` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hostaname_modifica` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish_ci;

--
-- Volcado de datos para la tabla `fac_nota_credito`
--

INSERT INTO `fac_nota_credito` (`id_nota_credito`, `id_cliente`, `id_tipo_documento`, `numero_documento`, `id_tipo_nota_credito`, `id_venta`, `fecha_emision`, `motivo`, `igv`, `total_gravada`, `total_igv`, `total_nota_credito`, `enviado_sunat`, `code_respuesta_sunat`, `descripcion_sunat_cdr`, `name_file_sunat`, `anulado`, `hash_cdr`, `hash_cpe`, `activo`, `eliminado`, `usuario_crea`, `fecha_crea`, `ip_publica_crea`, `ip_local_crea`, `navegador_crea`, `hostaname_crea`, `usuario_modifica`, `fecha_modifica`, `ip_publica_modifica`, `ip_local_modifica`, `navegador_modifica`, `hostaname_modifica`) VALUES
(1, 721, 5, '1', '01', 27, '2021-09-01', 'anulacion', 0.00, 3.50, 0.00, 3.50, '0', '', '', '', '0', '', '', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `fac_nota_credito_detalle`
--

CREATE TABLE `fac_nota_credito_detalle` (
  `id_nota_credito_detalle` bigint(20) NOT NULL,
  `id_nota_credito` bigint(20) DEFAULT NULL,
  `id_local_producto` bigint(20) DEFAULT NULL COMMENT 'producto de un local',
  `cantidad` decimal(8,2) DEFAULT NULL,
  `precio_unitario` decimal(11,2) DEFAULT NULL,
  `sub_total` decimal(11,2) DEFAULT NULL,
  `total` decimal(11,2) DEFAULT NULL,
  `id_venta_detalle` bigint(20) DEFAULT NULL COMMENT 'detalle de la venta relacionada',
  `activo` int(11) DEFAULT '1',
  `eliminado` int(11) DEFAULT '0',
  `usuario_crea` bigint(20) DEFAULT NULL,
  `fecha_crea` datetime DEFAULT NULL,
  `ip_publica_crea` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `ip_local_crea` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `navegador_crea` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hostaname_crea` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `usuario_modifica` bigint(20) DEFAULT NULL,
  `fecha_modifica` datetime DEFAULT NULL,
  `ip_publica_modifica` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `ip_local_modifica` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `navegador_modifica` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hostaname_modifica` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish_ci;

--
-- Volcado de datos para la tabla `fac_nota_credito_detalle`
--

INSERT INTO `fac_nota_credito_detalle` (`id_nota_credito_detalle`, `id_nota_credito`, `id_local_producto`, `cantidad`, `precio_unitario`, `sub_total`, `total`, `id_venta_detalle`, `activo`, `eliminado`, `usuario_crea`, `fecha_crea`, `ip_publica_crea`, `ip_local_crea`, `navegador_crea`, `hostaname_crea`, `usuario_modifica`, `fecha_modifica`, `ip_publica_modifica`, `ip_local_modifica`, `navegador_modifica`, `hostaname_modifica`) VALUES
(1, 1, 43, 1.00, 3.50, 3.50, 3.50, 28, 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `fac_tipo_nota_credito`
--

CREATE TABLE `fac_tipo_nota_credito` (
  `id_tipo_nota_credito` char(2) COLLATE utf8_spanish_ci NOT NULL,
  `tipo_nota_credito` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `activo` int(11) DEFAULT '1',
  `eliminado` int(11) DEFAULT '0',
  `usuario_crea` bigint(20) DEFAULT NULL,
  `fecha_crea` datetime DEFAULT NULL,
  `ip_publica_crea` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `ip_local_crea` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `navegador_crea` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hostaname_crea` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `usuario_modifica` bigint(20) DEFAULT NULL,
  `fecha_modifica` datetime DEFAULT NULL,
  `ip_publica_modifica` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `ip_local_modifica` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `navegador_modifica` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hostaname_modifica` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish_ci;

--
-- Volcado de datos para la tabla `fac_tipo_nota_credito`
--

INSERT INTO `fac_tipo_nota_credito` (`id_tipo_nota_credito`, `tipo_nota_credito`, `activo`, `eliminado`, `usuario_crea`, `fecha_crea`, `ip_publica_crea`, `ip_local_crea`, `navegador_crea`, `hostaname_crea`, `usuario_modifica`, `fecha_modifica`, `ip_publica_modifica`, `ip_local_modifica`, `navegador_modifica`, `hostaname_modifica`) VALUES
('01', 'Anulación de la operación', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('02', 'Anulación por error en el RUC', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('03', 'Corrección por error en la descripción', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('04', 'Descuento global', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('05', 'Descuento por item', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('06', 'Devolución total', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('07', 'Devolución por item', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('08', 'Bonificación', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('09', 'Disminucón en el valor', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `fac_tipo_nota_debito`
--

CREATE TABLE `fac_tipo_nota_debito` (
  `id_tipo_nota_debito` char(2) COLLATE utf8_spanish_ci NOT NULL,
  `tipo_nota_debito` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `activo` int(11) DEFAULT '1',
  `eliminado` int(11) DEFAULT '0',
  `usuario_crea` bigint(20) DEFAULT NULL,
  `fecha_crea` datetime DEFAULT NULL,
  `ip_publica_crea` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `ip_local_crea` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `navegador_crea` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hostaname_crea` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `usuario_modifica` bigint(20) DEFAULT NULL,
  `fecha_modifica` datetime DEFAULT NULL,
  `ip_publica_modifica` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `ip_local_modifica` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `navegador_modifica` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hostaname_modifica` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish_ci;

--
-- Volcado de datos para la tabla `fac_tipo_nota_debito`
--

INSERT INTO `fac_tipo_nota_debito` (`id_tipo_nota_debito`, `tipo_nota_debito`, `activo`, `eliminado`, `usuario_crea`, `fecha_crea`, `ip_publica_crea`, `ip_local_crea`, `navegador_crea`, `hostaname_crea`, `usuario_modifica`, `fecha_modifica`, `ip_publica_modifica`, `ip_local_modifica`, `navegador_modifica`, `hostaname_modifica`) VALUES
('01', 'Intereses por mora', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('02', 'Aumento en el valor', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
('03', 'Penalidades', 1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `gasto`
--

CREATE TABLE `gasto` (
  `id` int(11) NOT NULL,
  `descripcion` varchar(100) DEFAULT NULL,
  `precio` double DEFAULT NULL,
  `id_usuario` int(11) DEFAULT NULL,
  `fecha` date DEFAULT NULL,
  `hora` time DEFAULT NULL,
  `id_caja` int(11) DEFAULT NULL,
  `fecha_creacion` datetime DEFAULT NULL,
  `estado` int(11) NOT NULL DEFAULT '1',
  `id_tipopago` int(11) DEFAULT NULL,
  `id_proceso` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `gasto`
--

INSERT INTO `gasto` (`id`, `descripcion`, `precio`, `id_usuario`, `fecha`, `hora`, `id_caja`, `fecha_creacion`, `estado`, `id_tipopago`, `id_proceso`) VALUES
(19, '6 sandwich con huevo 2.5 cada uno', 15, 8, '2021-09-03', '13:51:40', 13, '2021-09-03 11:52:20', 3, 1, 504),
(20, 'pan y maca', 8, 8, '2021-09-03', '14:00:15', 13, '2021-09-03 12:00:56', 1, NULL, NULL),
(21, 'POR PRUEBA DE SISTEMA', 20, 8, '2021-09-03', '15:16:26', 13, '2021-09-03 13:16:42', 1, NULL, NULL),
(22, 'HABITACION 112', 255, 2, '2021-09-04', '09:05:31', 13, '2021-09-04 07:07:16', 3, 1, 500),
(23, '04 MATES DE MUÃ‘A', 10, 2, '2021-09-04', '14:39:58', 13, '2021-09-04 12:40:57', 3, 1, 498),
(24, 'BLOQUEADOR,IMPRESION, FILTRANTES, COMISION BOTICA', 8.5, 8, '2021-09-06', '09:35:12', 13, '2021-09-06 07:37:02', 3, 1, 513),
(26, 'late check out(7pm-04/09)', 50, 8, '2021-09-06', '15:31:57', 13, '2021-09-06 13:32:50', 3, 1, 516),
(28, 'COMISION BOTICA', 9.1, 8, '2021-09-07', '13:06:44', 13, '2021-09-07 11:07:29', 3, 1, 523),
(34, '01 HAB SIMPLE', 100, 8, '2021-09-07', '13:17:56', 13, '2021-09-07 11:18:11', 3, 1, 525),
(35, 'COMISION BOTICA', 9.1, 8, '2021-09-07', '13:18:12', 13, '2021-09-07 11:18:27', 3, 1, 525),
(36, 'PAN', 7, 8, '2021-09-07', '14:01:07', 13, '2021-09-07 12:01:22', 1, NULL, NULL),
(37, 'PAN,ESCOBA,PERRO CALIENTE', 41.3, 8, '2021-09-07', '14:02:19', 13, '2021-09-07 12:03:37', 3, 1, NULL),
(38, 'GAS,PAPA, ALVERGAS,QUESO', 59.1, 8, '2021-09-07', '14:04:01', 13, '2021-09-07 12:04:45', 1, NULL, NULL),
(39, 'COMISION BOTICA Y TAXI', 49.1, 8, '2021-09-08', '08:39:22', 13, '2021-09-08 06:40:46', 3, 1, 528),
(40, 'HAB 204', 20, 8, '2021-09-08', '08:42:25', 13, '2021-09-08 06:42:43', 3, 1, 528),
(41, 'IMPRESION Y COMI BOTICA', 2.9, 8, '2021-09-09', '12:41:08', 13, '2021-09-09 10:42:01', 3, 1, 531),
(42, 'GASTOS DEL 06/09-12/09', 132.2, 8, '2021-09-13', '13:47:01', 13, '2021-09-13 11:48:42', 2, 1, NULL),
(43, 'GASTOS', 117.4, 8, '2021-09-13', '13:52:19', 13, '2021-09-13 11:52:36', 1, NULL, NULL),
(45, 'COMPRAS DE MERCADO, PERRO CALIENTE,JAMON,FRUTAS', 17.2, 8, '2021-09-15', '12:20:09', 13, '2021-09-15 10:20:55', 1, NULL, NULL),
(46, 'SALCHICHA , JAMON,PAN', 155, 8, '2021-09-15', '12:21:46', 13, '2021-09-15 10:22:10', 1, NULL, NULL),
(47, 'HOJA BOND', 0.1, 8, '2021-09-15', '12:23:24', 13, '2021-09-15 10:23:52', 3, 1, 540),
(48, 'ACEITE,HUEVO,ARROZ, PAPEL HIGIENICO,PAN', 230.3, 8, '2021-09-16', '11:58:30', 13, '2021-09-16 09:59:39', 1, NULL, NULL),
(49, 'QUESO, PAPAYA,MANZANA,AVENA', 32.5, 8, '2021-09-16', '12:02:12', 13, '2021-09-16 10:02:53', 1, NULL, NULL),
(50, 'COMI GASEOSA', 0.2, 8, '2021-09-17', '13:15:54', 13, '2021-09-17 11:16:14', 3, 1, 547),
(51, 'pan ', 7, 10, '2021-09-20', '07:05:35', 13, '2021-09-20 05:05:53', 1, NULL, NULL),
(52, 'COMISION BOTICA , 01 GALLETA', 12.4, 8, '2021-09-21', '13:09:01', 13, '2021-09-21 11:10:11', 3, 1, 549),
(53, 'JARRA DE JUGO', 15, 8, '2021-09-21', '13:10:13', 13, '2021-09-21 11:10:33', 3, 1, 549),
(54, '01 HAB SIMPLE', 104, 8, '2021-09-21', '13:12:56', 13, '2021-09-21 11:13:25', 3, 1, 552),
(55, 'COMISION BOTICA', 1, 8, '2021-09-21', '13:14:51', 13, '2021-09-21 11:15:23', 3, 1, 550),
(56, 'IMPRESION', 0.6, 8, '2021-09-21', '13:15:24', 13, '2021-09-21 11:15:40', 3, 1, 550),
(57, 'BOX LUNCH', 7, 8, '2021-09-21', '14:50:31', 13, '2021-09-21 12:51:24', 3, 1, 544),
(58, 'X HORAS ADICIONALES', 50, 8, '2021-09-21', '14:56:50', 13, '2021-09-21 12:57:35', 3, 1, 546),
(59, 'PAN', 3, 10, '2021-09-22', '07:36:57', 13, '2021-09-22 05:37:09', 1, NULL, NULL),
(60, 'pan', 3, 10, '2021-09-23', '07:43:24', 13, '2021-09-23 05:43:39', 1, NULL, NULL),
(62, '04 BOX LUNCH', 14, 8, '2021-09-23', '14:07:41', 13, '2021-09-23 12:08:28', 3, 1, 554),
(63, '01 DESAYUNO', 10, 8, '2021-09-23', '14:14:27', 13, '2021-09-23 12:14:49', 3, 1, 555),
(64, 'COMI BOTICA', 0.6, 8, '2021-09-24', '11:55:00', 13, '2021-09-24 09:55:30', 3, 1, 563),
(65, 'PAN', 4, 10, '2021-09-26', '08:45:41', 13, '2021-09-26 06:46:20', 1, NULL, NULL),
(66, 'COMISION BOTICA,JUGO,IMPRESION', 7.9, 8, '2021-09-26', '12:57:18', 13, '2021-09-26 10:58:57', 3, 1, 567),
(67, '01 HAB SIMPLE', 100, 8, '2021-09-26', '12:58:58', 13, '2021-09-26 11:00:17', 3, 1, 567),
(68, 'pan', 4, 10, '2021-09-27', '10:20:57', 13, '2021-09-27 08:21:15', 1, NULL, NULL),
(69, 'HB SIMPLE', 70, 8, '2021-09-27', '12:22:01', 13, '2021-09-27 10:22:28', 3, 1, 565),
(70, 'pan ', 3, 10, '2021-09-28', '07:09:47', 14, '2021-09-28 05:10:15', 1, NULL, NULL),
(71, 'pan ', 3, 10, '2021-09-29', '07:32:17', 14, '2021-09-29 05:32:36', 1, NULL, NULL),
(72, 'por sobre girar habitaciÃ³n 112 29/09/21 precio real 160 ', 80, 10, '2021-09-29', '19:24:17', 14, '2021-09-29 17:25:56', 1, NULL, NULL),
(73, 'EXTENDIO SU ESTADIA HASTA LAS 5PM DEL 01/01/22', 70, 2, '2022-01-01', '11:56:54', 14, '2022-01-01 10:57:19', 3, 2, 586),
(74, 'DESAYUNO', 10, 10, '2022-01-01', '17:04:59', 14, '2022-01-01 16:05:18', 3, 2, 586),
(75, 'LAVANDERIA 3.5KL', 49, 10, '2022-01-01', '17:05:18', 14, '2022-01-01 16:05:40', 3, 2, 586),
(76, 'se compro mercado piña manzaana, ajo , papa , pimenton ', 13.5, 2, '2022-01-03', '15:37:30', 16, '2022-01-03 14:38:05', 1, NULL, NULL),
(77, 'factura f668-5492 rico pollo (salchicha y perros calientes)', 30.6, 2, '2022-01-03', '15:39:01', 16, '2022-01-03 14:39:57', 1, NULL, NULL),
(78, 'COMPRA MERCADO/ SANDIA, MELON, PLÑATANO, UVA , QUESO, PAPAYA, PLATANO DE FREIR, CARNE DE CORDERO)', 56, 2, '2022-01-04', '22:57:34', 18, '2022-01-04 21:59:04', 1, NULL, NULL),
(79, 'REDBULL, IMPRESION Y UN COLET', 22, 2, '2022-01-04', '22:59:29', 18, '2022-01-04 22:00:30', 3, 1, NULL),
(80, 'SE COBRO DE HAB 218 Y 212 SE PASO A LA CUENTA DE LA HAB 200 PERO FALLO EL SISTEMA Y ESTA EN REFACCIO', 313.2, 2, '2022-01-04', '23:02:25', 18, '2022-01-04 22:03:13', 3, 1, NULL),
(81, 'SE HACE EGRESO POR QUE SE FALLO AL SUMAR UNA HAB 200', 150, 10, '2022-01-04', '23:06:49', 19, '2022-01-04 22:07:17', 1, NULL, NULL),
(82, 'por falla de ingreso de la hab 210 monto a restar 174.50', 174.5, 10, '2022-01-05', '07:27:53', 19, '2022-01-05 06:31:35', 1, NULL, NULL),
(83, 'pan ', 11, 10, '2022-01-05', '07:33:25', 19, '2022-01-05 06:33:37', 1, NULL, NULL),
(84, 'LAVANDERIA', 24.5, 2, '2022-01-05', '08:11:48', 21, '2022-01-05 07:12:41', 3, 1, 591),
(85, 'ERROR DE CIERRE ', 300.5, 2, '2022-01-05', '08:15:14', 21, '2022-01-05 07:15:26', 1, NULL, NULL),
(86, 'PAN ', 4, 10, '2022-01-07', '07:21:14', 25, '2022-01-07 06:21:24', 1, NULL, NULL),
(87, 'pan', 7, 10, '2022-01-08', '07:04:08', 26, '2022-01-08 06:04:17', 1, NULL, NULL),
(88, 'MERCADO PARA ALMUERZO', 5, 2, '2022-01-08', '14:39:16', 27, '2022-01-08 13:39:59', 1, NULL, NULL),
(89, '02 VODKA DE FRESA ', 20, 10, '2022-01-09', '00:05:31', 29, '2022-01-08 23:05:55', 3, 1, NULL),
(90, 'pan y piña ', 15, 10, '2022-01-09', '07:03:20', 29, '2022-01-09 06:03:32', 1, NULL, NULL),
(91, 'queso', 30, 2, '2022-01-09', '13:49:47', 30, '2022-01-09 12:49:55', 1, NULL, NULL),
(92, 'pan', 6, 10, '2022-01-10', '07:07:31', 32, '2022-01-10 06:07:40', 1, NULL, NULL),
(93, 'por  falla de sistema ', 200, 10, '2022-01-10', '07:19:14', 32, '2022-01-10 06:19:30', 1, NULL, NULL),
(94, 'RICO POLLO FACTURA F668-55058 JAMONADA DE POLLO Y PERRO CALIENTE ', 20, 2, '2022-01-10', '12:25:34', 33, '2022-01-10 11:26:25', 2, NULL, NULL),
(95, 'FACTURA F001-4304 DISTRIBUCIONES LH DOS CAJAS DE MANTEQUILLA Y UNA CAJA DE MERMELADA', 138, 2, '2022-01-10', '12:26:55', 33, '2022-01-10 11:27:57', 1, NULL, NULL),
(96, 'MERCADO ', 96, 2, '2022-01-10', '12:28:04', 33, '2022-01-10 11:28:32', 1, NULL, NULL),
(97, ' PAN ', 8, 2, '2022-01-11', '07:51:15', 35, '2022-01-11 06:51:43', 1, NULL, NULL),
(98, 'HARINA SUELTA 1/2', 1.7, 2, '2022-01-11', '07:51:55', 35, '2022-01-11 06:52:22', 1, NULL, NULL),
(99, 'HUEVO FRITO Y UNA SALCHICHA', 4, 2, '2022-01-11', '11:47:12', 35, '2022-01-11 10:47:30', 3, 1, NULL),
(100, 'COPIAS', 1.5, 2, '2022-01-11', '11:47:41', 35, '2022-01-11 10:47:48', 3, 1, NULL),
(101, 'GALLETA ', 1, 2, '2022-01-12', '07:29:25', 36, '2022-01-12 06:29:35', 3, 1, NULL),
(102, 'PAN', 3, 2, '2022-01-12', '07:29:39', 36, '2022-01-12 06:29:51', 1, NULL, NULL),
(103, 'PRUEBA DE COBRO ', 120, 2, '2022-01-12', '10:51:53', 36, '2022-01-12 09:52:12', 1, NULL, NULL),
(104, 'HAB 216 PAGO X 1 NOCHE', 120, 2, '2022-01-12', '14:02:41', 36, '2022-01-12 13:03:30', 2, 1, NULL),
(105, 'HAB 218 PAGO X 1 NOCHE ', 100, 2, '2022-01-12', '14:18:09', 36, '2022-01-12 13:18:36', 2, 1, NULL),
(106, 'PAN ', 6, 10, '2022-01-13', '07:05:03', 37, '2022-01-13 06:05:23', 1, NULL, NULL),
(107, '01 GALLETA', 1, 2, '2022-01-13', '07:19:58', 38, '2022-01-13 06:20:09', 3, 1, NULL),
(108, 'pan ', 5, 10, '2022-01-14', '06:58:19', 39, '2022-01-14 05:58:28', 1, NULL, NULL),
(109, 'error de sistema', 166, 10, '2022-01-15', '07:05:33', 39, '2022-01-15 06:05:46', 3, 1, NULL),
(110, 'jamon y perro calientes', 20, 10, '2022-01-15', '07:06:25', 39, '2022-01-15 06:06:42', 1, NULL, NULL),
(111, 'pan ', 3, 10, '2022-01-15', '07:06:50', 39, '2022-01-15 06:06:56', 1, NULL, NULL),
(112, 'galletas', 2, 10, '2022-01-15', '07:07:13', 39, '2022-01-15 06:07:21', 3, 1, NULL),
(113, 'PAN', 6, 2, '2022-01-18', '09:07:47', 40, '2022-01-18 08:08:08', 1, NULL, NULL),
(114, 'ARVERJA', 1, 2, '2022-01-18', '09:08:15', 40, '2022-01-18 08:08:37', 1, NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `habitacion`
--

CREATE TABLE `habitacion` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) DEFAULT NULL,
  `descripcion` varchar(200) DEFAULT NULL,
  `precio` double DEFAULT NULL,
  `id_categoria` int(11) DEFAULT NULL,
  `estado` int(11) NOT NULL DEFAULT '1',
  `capacidad` int(11) NOT NULL DEFAULT '1',
  `fecha_creada` datetime DEFAULT NULL,
  `id_nivel` int(11) NOT NULL DEFAULT '0',
  `id_tarifa` int(11) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `habitacion`
--

INSERT INTO `habitacion` (`id`, `nombre`, `descripcion`, `precio`, `id_categoria`, `estado`, `capacidad`, `fecha_creada`, `id_nivel`, `id_tarifa`) VALUES
(51, 'HABITACION 100', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÃ‘O CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 3, 1, 1, '2021-08-19 17:50:28', 1, 2),
(71, 'HABITACION 102', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 4, 2, 1, '2022-01-01 08:18:07', 1, 1),
(72, 'HABITACION 104 ', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 4, 1, 1, '2022-01-01 08:18:42', 1, 1),
(74, 'HABITACION 106', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 4, 1, 1, '2022-01-01 08:22:31', 1, 1),
(75, 'HABITACION 108 ', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 3, 1, 1, '2022-01-01 08:23:14', 1, 2),
(76, 'HABITACION 110', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 3, 1, 1, '2022-01-01 08:23:42', 1, 2),
(77, 'HABITACION 112', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 4, 1, 1, '2022-01-01 08:33:15', 1, 1),
(78, 'HABITACION 114', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 5, 1, 1, '2022-01-01 08:33:40', 1, 4),
(79, 'HABITACION 116', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 4, 1, 1, '2022-01-01 08:34:07', 1, 1),
(82, 'HABITACION 118', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 4, 1, 1, '2022-01-01 08:35:41', 1, 1),
(83, 'HABITACION 200', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 9, 1, 1, '2022-01-01 08:36:48', 2, 5),
(84, 'HABITACION 202', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 10, 1, 1, '2022-01-01 08:38:44', 2, 3),
(85, 'HABITACION 204', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 3, 1, 1, '2022-01-01 08:39:02', 2, 2),
(86, 'HABITACION 206', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 3, 1, 1, '2022-01-01 08:39:27', 2, 2),
(87, 'HABITACION 208', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 5, 1, 1, '2022-01-01 08:40:03', 2, 4),
(88, 'HABITACION 210', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 3, 1, 1, '2022-01-01 08:40:38', 2, 2),
(89, 'HABITACION 212', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 4, 1, 1, '2022-01-01 08:41:11', 2, 1),
(90, 'HABITACION 214', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 5, 1, 1, '2022-01-01 08:41:42', 2, 4),
(91, 'HABITACION 216', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 4, 1, 1, '2022-01-01 08:42:01', 2, 1),
(92, 'HABITACION 218', 'RECOJO AEROPUERTO,MATE DE COCA, DESAYUNO, BAÑO CON AGUA FRIA Y CALIENTE, TV 32 PULGADAS, SECADOR DE CABELLO, CALEFACTOR, ROPERO,SNACK', 0, 4, 1, 1, '2022-01-01 08:42:45', 2, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `historial_mantenimiento`
--

CREATE TABLE `historial_mantenimiento` (
  `id` int(11) NOT NULL,
  `id_habitacion` int(11) NOT NULL,
  `detalle` text,
  `fecha` date NOT NULL,
  `costo` float NOT NULL DEFAULT '0',
  `fecha_fin` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `inventario`
--

CREATE TABLE `inventario` (
  `id` int(11) NOT NULL,
  `nombre` varchar(255) DEFAULT NULL,
  `cantidad` double DEFAULT NULL,
  `observacion` text,
  `fecha_creada` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `inventary_bed`
--

CREATE TABLE `inventary_bed` (
  `id` int(11) NOT NULL,
  `name` varchar(155) DEFAULT NULL,
  `quantity` float DEFAULT NULL,
  `bed_id` int(11) DEFAULT NULL,
  `create_date` datetime DEFAULT NULL,
  `tipo` int(11) NOT NULL DEFAULT '1',
  `descripcion` text,
  `id_proveedor` int(11) DEFAULT NULL,
  `precio` float DEFAULT NULL,
  `id_usuario` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `inventary_bed`
--

INSERT INTO `inventary_bed` (`id`, `name`, `quantity`, `bed_id`, `create_date`, `tipo`, `descripcion`, `id_proveedor`, `precio`, `id_usuario`) VALUES
(1, 'HAB 200', 1, 62, '2021-12-08 09:23:57', 1, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `nivel`
--

CREATE TABLE `nivel` (
  `id` int(11) NOT NULL,
  `nombre` varchar(65) DEFAULT NULL,
  `fecha_creada` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `nivel`
--

INSERT INTO `nivel` (`id`, `nombre`, `fecha_creada`) VALUES
(1, '1er piso', '2019-08-27 21:34:52'),
(2, '2do piso', '2019-08-27 21:36:11');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `nota_credito`
--

CREATE TABLE `nota_credito` (
  `id_fac` bigint(20) NOT NULL,
  `id_pventa` bigint(20) DEFAULT NULL,
  `id_phabitaciÃ³n` bigint(20) DEFAULT NULL,
  `id_cliente` bigint(20) DEFAULT NULL COMMENT 'cliente que usa el app',
  `id_comprobante` int(11) DEFAULT NULL COMMENT 'serie del comprobante',
  `id_local_caja` int(11) DEFAULT NULL,
  `numero_documento` varchar(15) COLLATE utf8_spanish_ci DEFAULT NULL,
  `id_tipo_moneda` int(11) DEFAULT NULL,
  `tipo_cambio` decimal(11,2) DEFAULT NULL,
  `id_tipo_pago` char(3) COLLATE utf8_spanish_ci DEFAULT NULL,
  `name_cliente` varchar(200) COLLATE utf8_spanish_ci DEFAULT NULL,
  `flag_guia_remitente` char(1) COLLATE utf8_spanish_ci DEFAULT '0',
  `id_gruia_remision` bigint(20) DEFAULT NULL,
  `numero_guia_remitente_tmp` varchar(15) COLLATE utf8_spanish_ci DEFAULT NULL COMMENT 'es de manera temporal',
  `numero_guia_transportista` varchar(15) COLLATE utf8_spanish_ci DEFAULT NULL,
  `orden_compra` varchar(20) COLLATE utf8_spanish_ci DEFAULT NULL,
  `fecha_emision` date DEFAULT NULL,
  `fecha_vencimiento` date DEFAULT NULL,
  `observaciones` text COLLATE utf8_spanish_ci,
  `pais` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `igv` decimal(8,2) DEFAULT NULL,
  `recibido` decimal(11,2) DEFAULT NULL,
  `vuelto` decimal(11,2) DEFAULT NULL,
  `total_exonerada` decimal(11,2) DEFAULT NULL,
  `total_inafecta` decimal(11,2) DEFAULT NULL,
  `total_gravada` decimal(11,2) DEFAULT NULL,
  `total_igv` decimal(11,2) DEFAULT NULL,
  `total_gratuita` decimal(11,2) DEFAULT NULL,
  `total_venta` decimal(11,2) DEFAULT NULL,
  `total_utilidad` decimal(11,2) DEFAULT NULL COMMENT 'suma de los porcentajes de ganancia de los productos del detalle',
  `enviado_sunat` char(1) COLLATE utf8_spanish_ci DEFAULT '0',
  `code_respuesta_sunat` varchar(5) COLLATE utf8_spanish_ci DEFAULT NULL,
  `descripcion_sunat_cdr` varchar(300) COLLATE utf8_spanish_ci DEFAULT NULL,
  `name_file_sunat` varchar(80) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hash_cdr` varchar(200) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hash_cpe` varchar(200) COLLATE utf8_spanish_ci DEFAULT NULL,
  `pagado` int(11) DEFAULT '1' COMMENT '1:pagado 0:credito',
  `anulado` char(1) COLLATE utf8_spanish_ci DEFAULT '0' COMMENT 'comunicacion de baja',
  `liquidado` int(11) DEFAULT '0' COMMENT 'indica si la venta ya se ha liquidado en el cierre de caja, si esta en 1 no se tomara en cuenta para los siguientes cierres de caja',
  `activo` int(11) DEFAULT '1',
  `eliminado` int(11) DEFAULT '0',
  `usuario_crea` bigint(20) DEFAULT NULL,
  `fecha_crea` datetime DEFAULT NULL,
  `ip_publica_crea` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `ip_local_crea` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `navegador_crea` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hostaname_crea` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `usuario_modifica` bigint(20) DEFAULT NULL,
  `fecha_modifica` datetime DEFAULT NULL,
  `ip_publica_modifica` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `ip_local_modifica` varchar(30) COLLATE utf8_spanish_ci DEFAULT NULL,
  `navegador_modifica` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL,
  `hostaname_modifica` varchar(100) COLLATE utf8_spanish_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pasajero`
--

CREATE TABLE `pasajero` (
  `id` int(11) NOT NULL,
  `id_proceso` int(11) DEFAULT NULL,
  `id_persona` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin;

--
-- Volcado de datos para la tabla `pasajero`
--

INSERT INTO `pasajero` (`id`, `id_proceso`, `id_persona`) VALUES
(1, 639, 837);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `persona`
--

CREATE TABLE `persona` (
  `id` int(11) NOT NULL,
  `tipo_documento` int(11) DEFAULT NULL,
  `documento` varchar(12) DEFAULT NULL,
  `giro` varchar(255) DEFAULT NULL,
  `nombre` varchar(100) DEFAULT NULL,
  `fecha_nac` date DEFAULT NULL,
  `razon_social` varchar(150) DEFAULT NULL,
  `direccion` varchar(100) DEFAULT NULL,
  `address` text,
  `fecha_creada` datetime DEFAULT NULL,
  `tipo` int(11) DEFAULT '1',
  `sueldo` float(10,2) DEFAULT NULL,
  `vip` int(11) NOT NULL DEFAULT '0',
  `contador` int(11) NOT NULL DEFAULT '0',
  `limite` int(11) NOT NULL DEFAULT '7',
  `nacionalidad` varchar(25) DEFAULT NULL,
  `estado_civil` varchar(12) DEFAULT NULL,
  `ocupacion` varchar(255) DEFAULT NULL,
  `medio_transporte` varchar(65) DEFAULT NULL,
  `destino` varchar(55) DEFAULT NULL,
  `motivo` varchar(255) DEFAULT NULL,
  `telefono` varchar(25) DEFAULT NULL,
  `celular` varchar(25) DEFAULT NULL,
  `pago` int(11) NOT NULL DEFAULT '0',
  `estado` int(11) NOT NULL DEFAULT '1',
  `alergia` varchar(655) DEFAULT NULL,
  `email` varchar(50) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `persona`
--

INSERT INTO `persona` (`id`, `tipo_documento`, `documento`, `giro`, `nombre`, `fecha_nac`, `razon_social`, `direccion`, `address`, `fecha_creada`, `tipo`, `sueldo`, `vip`, `contador`, `limite`, `nacionalidad`, `estado_civil`, `ocupacion`, `medio_transporte`, `destino`, `motivo`, `telefono`, `celular`, `pago`, `estado`, `alergia`, `email`, `password`) VALUES
(714, 1, NULL, NULL, 'gionela arredondo', NULL, NULL, 'av. tullumayo 872, sol del oriente hotel', 'av. tullumayo 872, sol del oriente hotel', '2021-08-24 13:15:02', 1, NULL, 0, 0, 7, NULL, '990847962', NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, NULL, NULL, NULL),
(715, 1, '10734562', '', 'JOSE LUIS VALLADARES TELLO', NULL, NULL, 'av. tullumayo 872, sol del oriente hotel', 'NULL', '2021-08-24 13:20:07', 1, NULL, 0, 0, 7, 'NULL', '990847962', 'NULL', 'Natural', 'NULL', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(716, 6, '10076239741', NULL, 'HUILLCA SALAS LUCY', NULL, 'HUILLCA SALAS LUCY', 'NULL', NULL, '2021-08-24 16:01:55', 2, NULL, 0, 0, 7, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, NULL, NULL, NULL),
(717, 1, '40877123', 'PERU', 'ARTURO  CCASANI', '0000-00-00', '', 'NULL', 'NULL', '2021-08-24 16:39:24', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(718, 1, '41866210', '', 'gionela arredondo', NULL, NULL, 'av. tullumayo 872, sol del oriente hotel', NULL, '2021-08-26 12:47:40', 1, NULL, 0, 0, 7, '-', '990847962', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(719, 1, '06204856', '', 'hector ruben peÃ±a tarazona', NULL, NULL, 'av. tullumayo 872, sol del oriente hotel', 'NULL', '2021-08-26 12:54:27', 1, NULL, 0, 0, 7, 'NULL', '990847962', 'NULL', 'Natural', 'NULL', 'AGENCIA CUMBRES ANDINAS', NULL, NULL, 0, 1, NULL, NULL, NULL),
(720, 6, '30860514', '', 'david alonso ponce ramirez', '0000-00-00', '', 'NULL', 'NULL', '2021-08-26 13:28:31', 1, NULL, 0, 0, 7, '-', '987940643', '1', 'Empresa', '-', 'girar factura: ruc 20516556561', NULL, NULL, 0, 1, NULL, NULL, NULL),
(721, 1, '46981202', 'NULL', 'GERSON OMAR PEREIRA TORRES', '0000-00-00', '', 'NULL', 'NULL', '2021-08-27 11:32:07', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'aaaa', NULL, NULL, 0, 1, NULL, NULL, NULL),
(722, 1, '73765950', '', 'MARLENE TERESA OLIVERA', NULL, NULL, 'NULL', NULL, '2021-08-27 13:44:40', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(723, 1, '45472807', '', 'CINTHYA ELIZABETH PEÃ‘A', '0000-00-00', '', 'NULL', 'AV TULLUMAYU', '2021-08-27 13:46:17', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'AGENCIA CUMBRES ANDINAS', NULL, NULL, 0, 1, NULL, NULL, NULL),
(724, 1, '44237319', '', 'PAOLA LIZETTE OLIVERA', '0000-00-00', '', 'NULL', NULL, '2021-08-27 13:47:49', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'AGENCIA CUMBRES ANDINAS', NULL, NULL, 0, 1, NULL, NULL, NULL),
(725, 1, '42431385', 'PERU ', 'VERONICA LA ROSA  AGUERO ', NULL, NULL, 'NULL', NULL, '2021-08-29 08:49:04', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(726, 6, '20600330820', '', 'ECODES INGENIERIA S.A.S. - SUCURSAL PERU', '0000-00-00', '', 'NULL', 'NULL', '2021-09-01 08:16:31', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(727, 6, '20607209180', '', 'DSG PERU TECHNOLOGY SOCIEDAD COMERCIAL DE RESPONSABILIDAD LIMITADA', '0000-00-00', '', 'gpereira92@hotmail.com', 'AV. TUPAC AMARU NRO 211 URB. SEÃ‘OR DE LOS MILAGROS ', '2021-09-01 08:22:12', 1, NULL, 0, 0, 7, '-', '98882882', '1', 'Natural', '-', 'aa', NULL, NULL, 0, 1, NULL, NULL, NULL),
(728, 1, '10782082', '', 'karen milagros reynoso', '0000-00-00', '', 'NULL', 'CAL. 3 MZA. C LOTE 4 URB. LAS PRADERAS DE LURIN ', '2021-09-03 10:41:55', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(729, 6, '20516556561', '', 'LIMAGAS NATURAL PERU SOCIEDAD ANONIMA', '0000-00-00', '', 'NULL', 'CAL. 3 MZA. C LOTE 4 URB. LAS PRADERAS DE LURIN ', '2021-09-03 10:45:14', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Empresa', '-', 'late check out(7pm)', NULL, NULL, 0, 1, NULL, NULL, NULL),
(730, 6, '20600330820', '', 'ECODES INGENIERIA S.A.S. - SUCURSAL PERU', '0000-00-00', '', 'NULL', 'CAL. CALLE AMADOR MERINO REYNA NRO 295 INT. 702 ', '2021-09-03 10:51:03', 1, NULL, 0, 0, 7, '-', '986638200', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(731, 1, '09586573', '', 'GRIMALDO VILCA CARBAJAL', '0000-00-00', '', 'NULL', 'CAL. 3 MZA. C LOTE 4 URB. LAS PRADERAS DE LURIN ', '2021-09-03 11:11:30', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(732, 1, '45147154', '', 'PERCY DIOMEDES CASTILLA CONDORI', '0000-00-00', '', 'av. tullumayo 872, sol del oriente hotel', 'av. tullumayo 872, sol del oriente hotel', '2021-09-03 11:15:46', 1, NULL, 0, 0, 7, '-', '990847962', '1', 'Natural', '-', 'x 1 hora', NULL, NULL, 0, 1, NULL, NULL, NULL),
(733, 1, '24995112', 'PERU', 'JORGE MARTINEZ CASANI', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2021-09-04 12:54:56', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(734, 1, '76028710', 'PERU', 'VANESSA CORDOVA', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2021-09-04 12:56:49', 1, NULL, 0, 0, 7, '-', '990847962', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(735, 1, '46262195', 'PERU', 'MELIZA CORDOVA', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2021-09-04 12:58:50', 1, NULL, 0, 0, 7, '-', '990847962', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(736, 1, '70524230', '', 'RICHARD ADRIAN ALEJANDRO SANCHEZ VASQUEZ', '0000-00-00', '', 'av. tullumayo 872, sol del oriente hotel', 'av. tullumayo 872, sol del oriente hotel', '2021-09-05 13:15:17', 1, NULL, 0, 0, 7, '-', '990847962', '1', 'Natural', '-', 'SFADS', NULL, NULL, 0, 1, NULL, NULL, NULL),
(737, 1, '72396321', '', 'JORGE ANTONIO MANRIQUE PURIZACA', '0000-00-00', '', 'NULL', 'NULL', '2021-09-06 07:11:11', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(738, 1, '08168678', '', 'MARIO DANILO ROMERO TORRES', '0000-00-00', '', 'NULL', 'PUERTO MALDONADO', '2021-09-06 07:18:42', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(739, 2, '08507531', 'EE UU MEXICANOS', 'ADALICIA FERNANDEZ ARRAS DE MARQUEZ', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2021-09-06 07:28:07', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(740, 1, '60640276', '', 'DANNA STEPHANY TORRES MACEDO', '0000-00-00', '', 'NULL', 'NULL', '2021-09-06 07:33:25', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(741, 1, '70210716', '', 'MAURICIO CARBAJAL VALENCIA', '0000-00-00', '', 'NULL', 'CAL. 3 MZA. C LOTE 4 URB. LAS PRADERAS DE LURIN ', '2021-09-07 06:59:37', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(742, 1, '41931003', '', 'YUDER FERMIN GONZALES SOTO', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-07 07:07:20', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'CON FACTURA', NULL, NULL, 0, 1, NULL, NULL, NULL),
(743, 1, '41824854', '', 'NOE VERA VILCAS', '0000-00-00', '', 'NULL', 'ABANCAY', '2021-09-07 07:11:23', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(744, 1, '29659480', 'LIMA', 'GREGORIO NAVARRO CONDORI', '0000-00-00', '', 'NULL', 'NULL', '2021-09-07 11:05:03', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(745, 1, '29351793', '', 'MADELEINE SUSANA LAZO ZEGARRA', '0000-00-00', '', 'NULL', 'NULL', '2021-09-07 11:17:16', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(746, 1, '05302437', '', 'FRANCISCO TUESTA MURAYARI', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2021-09-08 05:57:50', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(747, 1, '00865286', '', 'WILSON PACAYA FLORES', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2021-09-08 06:00:13', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(748, 1, '26737690', '', 'NATIVIDAD GONZALES HUAMAN', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-08 11:24:46', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(749, 1, '71823178', '', 'ROSA JULCAMORO OCAS', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-08 11:26:25', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(750, 1, '72472555', 'PERU', 'EDUARDO JUNIOR PORRAS ROJAS', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-10 04:09:09', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'g', NULL, NULL, 0, 1, NULL, NULL, NULL),
(751, 1, '29116688', '', 'GERMAN WALTER VASQUEZ YSASI', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2021-09-10 14:04:46', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(752, 1, '000610839', 'CHILE', 'ALEXIS ALEJANDRO MORAN BERRIOS ', '0000-00-00', '', 'NULL', 'NULL', '2021-09-10 19:56:32', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'girar factura: ruc 20551250742', NULL, NULL, 0, 1, NULL, NULL, NULL),
(753, 1, '47011810', '', 'NILER DAVILA AMBROSIO', '0000-00-00', '', 'NULL', 'AREQUIPA', '2021-09-11 09:39:28', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'SE GIRA FACTURA', NULL, NULL, 0, 1, NULL, NULL, NULL),
(754, 1, '20590855', '', 'GERARDO SANCHEZ ABEL', '0000-00-00', '', 'NULL', 'NULL', '2021-09-12 12:50:22', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(755, 1, '33425908', 'AREQUIPA', 'CARMEN CECILIA RODRIGUEZ CABADA', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-13 11:25:19', 1, NULL, 0, 0, 7, '-', '958848774', '1', 'Natural', '-', 'FACTURA GOOD BRANDS E.I.R.L. RUC : 20602286291', NULL, NULL, 0, 1, NULL, NULL, NULL),
(756, 1, '29306110', 'LIMA', 'MILWAR ANTONIO TEJADA CACERES', '0000-00-00', '', 'NULL', 'AREQUIPA', '2021-09-13 11:26:46', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'SE GIRA FACTURA', NULL, NULL, 0, 1, NULL, NULL, NULL),
(757, 1, '077800855', '', 'RICARDO CARDENAS', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-13 11:28:05', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'SE GIRA FACTURA', NULL, NULL, 0, 1, NULL, NULL, NULL),
(758, 2, 'G22272851', '', 'GERARDO,EUNICE,AMBRIZ', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-13 11:36:55', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'PERU ENCANTOS', NULL, NULL, 0, 1, NULL, NULL, NULL),
(759, 1, '06693189', '', 'LINCOLN TUESTA VALVERDE', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-15 10:00:02', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'CUMBRES ANDINAS', NULL, NULL, 0, 1, NULL, NULL, NULL),
(760, 2, '002074634', '', 'ZORAIDA ARVELO GONZALES', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-15 10:19:18', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(761, 1, '41047365', 'LIMA', 'MERCEDES PARRAGA LUQUE', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-16 09:38:35', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'TIENEN UN GATO', NULL, NULL, 0, 1, NULL, NULL, NULL),
(762, 1, '04636579', '', 'JUAN RAMON ELEUTERIO FLOR ROJAS', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-16 12:10:22', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(763, 1, '43477769', 'PERU', 'ALEX RICHARD CUZCANO CUZCANO', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-17 11:14:34', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'ES CON FACTURA', NULL, NULL, 0, 1, NULL, NULL, NULL),
(764, 2, 'G28769321', 'MEXICO', 'PAULINA MARTINEZ GOMEZ', '0000-00-00', '', 'NULL', 'MEXICO', '2021-09-17 13:28:10', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(765, 1, '41095053', 'CUSCO', 'ROGER ANGEL ZERON BASCOPE', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-19 08:10:51', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(766, 1, '10761226', 'PERU', 'ROSARIO DEL PILAR GONZALES BARDALES', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-19 12:57:25', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'CUMBRES ANDINAS', NULL, NULL, 0, 1, NULL, NULL, NULL),
(767, 2, '098777TYUUI', 'MEXICO', 'STEFANO CANDIA', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2021-09-21 11:19:48', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(768, 1, '765439009', 'LIMA', 'GUSTAVO MONTENEGRO', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-21 11:29:53', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(769, 1, '438799854', 'LIMA', 'DAVID VILLANUEVA', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-21 12:53:50', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(770, 1, '71272592', 'PERU', 'HEIDY YADIRA GIURFA LLONTOP', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-22 05:41:33', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'SE GIRA BOLETA ', NULL, NULL, 0, 1, NULL, NULL, NULL),
(771, 1, '45627455', 'LIMA', 'CLAUDIA VICTORIA CHAVEZ SUMARAN', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-22 13:40:28', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(772, 1, '29424835', 'AREQUIPA', 'JAVIER JULIO CONDE PONCE', '0000-00-00', '', 'NULL', 'AREQUIPA', '2021-09-23 12:03:08', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'BOOKING', NULL, NULL, 0, 1, NULL, NULL, NULL),
(773, 1, '29424238', 'AREQUIPA', 'SIOMARA REYNA PAREDES TORRES', '0000-00-00', '', 'NULL', 'AREQUIPA', '2021-09-23 12:04:47', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(774, 1, '80442799', 'JULIACA', 'ZAIDA YOLANDA ZAMBRANO CAMA', '0000-00-00', '', 'NULL', 'NULL', '2021-09-23 12:06:30', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(775, 1, '74086554', '', 'MARIA FERNANDA QUISPE', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-24 09:54:32', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(776, 1, '00792681', 'PERU', 'BORIS SILES COHAILA', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2021-09-24 22:03:18', 1, NULL, 0, 0, 7, '-', '979491576', '1', 'Empresa', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(777, 1, '80134264', '', 'DINA CASTILLO GUILLEN DE RADO', '0000-00-00', '', 'NULL', 'NULL', '2021-09-25 10:21:37', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(778, 1, '45582277', 'PERU', 'JAVIER ELVIS FLORES AYALA ', '0000-00-00', '', 'NULL', 'LIMA', '2021-09-27 10:37:19', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(779, 1, '42724495', NULL, 'NADIA PEGGY ENCALADA BORJAS', NULL, NULL, 'HOTEL@GMAIL.COM', 'CAL. 41 NRO 840 URB. CORPAC ', '2021-09-27 16:40:10', 1, NULL, 0, 0, 7, NULL, '956724524', NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, NULL, NULL, NULL),
(780, 1, '45189549', NULL, 'MARISEL DEL ROSARIO INOCENTE OYOLA', NULL, NULL, 'HOTEL@GMAIL.COM', 'URB. LOS CIPRECES MZ.GLT.2 - LIMA', '2021-09-27 16:48:53', 1, NULL, 0, 0, 7, NULL, '934948447', NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, NULL, NULL, NULL),
(781, 6, '20546736718', 'LIMA', 'UNIDAD EJECUTORA 002 - FONDO INTANGIBLE SOLIDARIO DE SALUD - FISSAL', '0000-00-00', '', 'HOTEL@GMAIL.COM', 'CAL. 41 NRO 840 URB. CORPAC ', '2021-09-27 16:51:31', 1, NULL, 0, 0, 7, '-', '934948447', '1', 'Empresa', '-', 'REQUIERE FACTURA CON RUC 20546736718', NULL, NULL, 0, 1, NULL, NULL, NULL),
(782, 6, '20603348533', NULL, 'INNOVALITY S.A.C.', NULL, NULL, '.', 'CAL. MERCATOR NRO 401 INT. A URB. CORPAC ', '2021-09-28 22:50:26', 1, NULL, 0, 0, 7, NULL, '991934415', NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, NULL, NULL, NULL),
(783, 1, '29575015-0', 'PERU', 'alberto niÃ±o de guzman sanchez', '0000-00-00', '', 'NULL', 'urb.sargento lores g 08', '2021-09-29 23:21:31', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(784, 1, '75355062', 'PERU', 'KAREN LIZ UNTAMA RIVAS', '0000-00-00', '', 'NULL', 'LIMA', '2021-10-01 19:54:54', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(785, 1, '40911905', 'PERU', 'EDUARDO PAUL DIAZ MANRIQUE', '0000-00-00', '', 'NULL', 'NULL', '2021-10-01 20:33:09', 1, NULL, 0, 0, 7, '-', '949076093', '1', 'Natural', '-', 'CON FACTURA', NULL, NULL, 0, 1, NULL, NULL, NULL),
(786, 1, '08893238', 'PERU', 'ROGER ANTONIO MURO GUARDIAN', NULL, NULL, 'NULL', NULL, '2021-10-02 11:51:57', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(787, 1, '46207849', 'JUNIN', 'FREDDY BONNY PALOMINO Ã‘AHUERO', '0000-00-00', NULL, 'NULL', NULL, '2021-10-02 22:32:11', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Natural', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(788, 1, '74503014', 'PERU', 'MELLADO DUEÃ‘AS CHRIS ANDREA ', NULL, NULL, 'NULL', NULL, '2021-10-04 12:02:18', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(789, 1, '45338687', NULL, 'CESAR BRAVO', NULL, NULL, 'av. tullumayo 872, sol del oriente hotel', 'av. tullumayo 872, sol del oriente hotel', '2021-12-08 13:24:34', 1, NULL, 0, 0, 7, NULL, '990847962', NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, NULL, NULL, NULL),
(790, 2, '', NULL, 'ANTONIO ATALA ', NULL, NULL, 'av. tullumayo 872, sol del oriente hotel', 'av. tullumayo 872, sol del oriente hotel', '2021-12-08 13:26:45', 1, NULL, 0, 0, 7, NULL, '990847962', NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, NULL, NULL, NULL),
(791, 2, '519895316', 'UNITED STATES OF AMERICA', 'CHRISTIAN JAY DEL MUNDO', '0000-00-00', '', 'csamso.631064@guest.booking.com', 'ESTADOS UNIDOS', '2022-01-01 09:13:17', 1, NULL, 0, 0, 7, '-', '+1 708 843 1', '1', 'Natural', '-', 'LLEGO EL 31/12 A LAS 11:00 PM', NULL, NULL, 0, 1, NULL, NULL, NULL),
(792, 2, '577700342', 'ESTADOS UNIDOS ', 'STEVEN  EVERET WILES', '0000-00-00', NULL, NULL, '.', '2022-01-01 16:21:43', 1, NULL, 0, 0, 7, NULL, '.', NULL, 'Natural', NULL, '.', NULL, NULL, 0, 1, NULL, NULL, NULL),
(793, 1, '44989819', 'PERU', 'ANITA ELIZABETH FERNANDEZ BARRIENTOS ', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2022-01-01 16:26:32', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(794, 1, '43011113', 'PERU', 'LUIS ALBERTO CHOQUEHUANCA ALCCAMARI', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-01 17:05:12', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Empresa', '-', 'girar factura: ruc  20604275513', NULL, NULL, 0, 1, NULL, NULL, NULL),
(795, 1, '27366295', 'PERU', 'MRIA JESUS DE VEGA VIGIL', '0000-00-00', NULL, NULL, 'AV ZORRITOS ', '2022-01-02 06:15:22', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Natural', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(796, 1, '71509706', 'PERU', 'FERNANDO VEGA VIGIL', '0000-00-00', NULL, NULL, 'AV ZORRITOS ', '2022-01-02 06:16:14', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(797, 1, '43314401', 'PERU', 'AMADOR FERNANDO VEGA LEYVA ', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-02 06:17:13', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(798, 1, '42873670', 'LIMA', 'WALTER JESUS NORIEGA SUAREZ', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-02 11:52:35', 1, NULL, 0, 0, 7, '-', '991401560', '1', 'Natural', '-', 'DOS ADULTOS Y DOS NIÑOS', NULL, NULL, 0, 1, NULL, NULL, NULL),
(799, 1, '42573140', 'LIMA-COMAS ', 'ROXANA PATRICIA CASTILLO CRUZADO ', '0000-00-00', NULL, NULL, 'AV MANUEL GONZAL.ES ', '2022-01-02 17:19:19', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(800, 1, '79806721', 'LIMA-COMAS ', 'CAMILA BELEN FARFAN CASTILLO', '0000-00-00', NULL, NULL, 'AV . MANUEL GONZALES', '2022-01-02 17:20:41', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(801, 1, '42123491', 'LIMA', 'CESAR HERNAN FARFAN SANTA CRUZ ', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-02 17:21:30', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(802, 1, '72028188', 'LIMA', 'CAMILA DEL PILAR EGOAVIL AVILA', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2022-01-03 10:02:45', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NO', NULL, NULL, 0, 1, NULL, NULL, NULL),
(803, 1, '42884146', 'ESTADOS UNIDOS DE AMERICA ', 'FERNANDO SAMUDIO FRANCO', '0000-00-00', '', 'NULL', 'tullumayo 872', '2022-01-03 10:06:02', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NO', NULL, NULL, 0, 1, NULL, NULL, NULL),
(804, 1, '45259900', 'PERU', 'YONY MERMA ILACHOQUE', '0000-00-00', NULL, NULL, 'ASOC . VILLA CONTINENTAL ', '2022-01-03 19:38:21', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(805, 1, '   43562126 ', 'PERU ', 'WILBERT CHAUPI ALVAREZ', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-03 19:38:42', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(806, 1, '45529874', 'PERU', 'LESLIE CARMEN HERRERA HUARCAYA', '0000-00-00', NULL, NULL, 'VILLA CONTINENTAL ', '2022-01-03 19:41:04', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(807, 1, '70089114', 'PERU', 'GILBER CHAUPI ALVAREZ', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-03 19:41:15', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(808, 1, '63231020', 'PERU', 'FERNANDA BRASI CHAUPI HERRERA', '0000-00-00', NULL, NULL, 'VILLA CONTINENTAL ', '2022-01-03 19:44:03', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(809, 1, '62754842', 'PERU', 'PAOLA DASHYRA CHAUPI  MERMA', '0000-00-00', NULL, NULL, 'VILLA CONTINENTAL ', '2022-01-03 19:44:46', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(810, 1, '61799719', 'NULL', 'AYELIN AMYRA CHAUPI MERMA ', '0000-00-00', NULL, NULL, 'VILLA CONTINENTAL ', '2022-01-03 19:45:34', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(811, 1, '79680706', 'PERU', 'ANDREA BRIANA CHAUPI', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-03 19:45:59', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(812, 1, '08315526', 'LIMA', 'LOLA MARIA UYENO MEZA DE RAMIREZ', '0000-00-00', NULL, NULL, 'JR BOLOGNESI ', '2022-01-03 23:15:31', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(813, 1, '10675065', 'LIMA', 'ROBERTO MARCOS RAMIREZ UYENO ', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-03 23:16:23', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(814, 1, '71370848', 'LIMA', 'VALERIA  BELEN RAMIREZ DEDIOS ', '0000-00-00', NULL, NULL, 'JR BOLOGNESI ', '2022-01-03 23:18:47', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(815, 1, '46752159', 'LIMA', 'ALBERTO JESUS RAMIREZ UYENO ', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-03 23:19:05', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(816, 1, '16726709', 'AREQUIPA', 'DILMA GREGORIA GAMARRA CHAVESTA', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-04 22:10:11', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(817, 7, 'AP923957', 'COLOMBIA', 'ANGELA `PAOLA  SALAMANCA SIERRA ', '0000-00-00', NULL, NULL, 'NULL', '2022-01-07 17:16:56', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(818, 7, 'AR117569', 'COLOMBIA', 'WILLIAN ALEJANDRO NITOLA', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-07 20:11:51', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'INGRESO /MEDIA TARIFA ', NULL, NULL, 0, 1, NULL, NULL, NULL),
(819, 1, '46766213', 'LIMA', 'KARLA LISET RIQUELME ANGULO ', '0000-00-00', NULL, NULL, 'JR TIAHUANACO ', '2022-01-07 20:33:31', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(820, 1, '46766225', 'LIMA', 'KAREN VICTORIA RIQUELME ANGULO', '0000-00-00', NULL, NULL, 'JR TIAHUANACO ', '2022-01-07 20:34:53', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(821, 1, '46429604', 'LIMA', 'KAREN  ESTEFANIA MENDEZ NAVARRO', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-07 20:36:15', 1, NULL, 0, 0, 7, '-', '933205574', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(822, 1, '77113604', 'LIMA', 'LEONARDO ERAZO BALDEON ', '0000-00-00', NULL, NULL, 'CARRETERA LIMA- CANTA ', '2022-01-08 22:59:06', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(823, 1, '15283798', 'LIMA', 'RAQUEL BALDEON QUISPE', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-08 22:59:35', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(824, 1, '42201697', 'LIMA', 'JAQUELINE TORRES GONZALES', '0000-00-00', NULL, NULL, 'JR TIAHUANACO -ZARATE ', '2022-01-08 23:03:00', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(825, 1, '75292963', 'LIMA', 'PEDRO ALEXANDER HUAMAN TORRES', '0000-00-00', NULL, NULL, 'JR TIAHUANACO ', '2022-01-08 23:04:03', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(826, 1, '45441899', 'LIMA- ', 'EDSON HUAMAN AGUIRRE', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-08 23:04:31', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(827, 1, '46681075', 'CUSCO', 'AMERICA LIBERTAD SANCHEZ PINEDO ', '0000-00-00', NULL, NULL, 'calle cordova - calca', '2022-01-09 05:59:47', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(828, 1, '72479372', 'cusco ', 'JHON DANIEL GAMARRA ', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2022-01-09 06:00:04', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(829, 1, '44430361', 'LIMA', 'JUAN OCHOA CORNELIO', '0000-00-00', NULL, NULL, 'AV SUSA PELAEZ 1111 BLOCK ', '2022-01-09 23:12:23', 1, NULL, 0, 0, 7, NULL, 'NULL', NULL, 'Empresa', NULL, '', NULL, NULL, 0, 1, NULL, NULL, NULL),
(830, 1, '31037580', 'APURIMAC ', 'ELSA AURORA POZO IBAÑEZ', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-09 23:12:55', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(831, 6, '20605475273', 'PERU', 'INTEGRA RETAIL S.A.C.', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2022-01-10 11:12:09', 1, NULL, 0, 0, 7, '-', '972951604', '1', 'Empresa', '-', 'YUDER GONZALES SOTO', NULL, NULL, 0, 1, NULL, NULL, NULL),
(832, 6, '20564517659', '', 'ROBERTO JESUS VELA MORI', '0000-00-00', '', 'ROBERTO.VELA.M@GMAIL.COM', 'PUCALLPA', '2022-01-12 09:49:35', 1, NULL, 0, 0, 7, '-', '990847962', '1', 'Natural', '-', 'HGKJH', NULL, NULL, 0, 1, NULL, NULL, NULL),
(833, 1, '09890606', 'PERU', 'CARLOS DIONICIO SUPO YUCRA', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-12 13:27:27', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'CON FACTURA', NULL, NULL, 0, 1, NULL, NULL, NULL),
(834, 1, '41410386', 'LIMA', 'JUAN SILVESTRE CASTRO PAULLO', '0000-00-00', '', 'NULL', 'LIMA', '2022-01-12 14:57:11', 1, NULL, 0, 0, 7, '-', '940985475', '1', 'Natural', '-', 'girar factura: ruc 20605977406', NULL, NULL, 0, 1, NULL, NULL, NULL),
(835, 1, '40981015', 'LIMA', 'ANGEL DANIEL MALIMBA POMPA ', '0000-00-00', '', 'NULL', 'CUSCO', '2022-01-12 21:58:56', 1, NULL, 0, 0, 7, '-', 'NULL', '1', 'Natural', '-', 'SIN DESAYUNO NI FACTURA ', NULL, NULL, 0, 1, NULL, NULL, NULL),
(836, 1, '09286889', 'PERU', 'LUIS ALBERTO ESQUIVEL TORRES', '0000-00-00', '', 'NULL', 'av. tullumayo 872, sol del oriente hotel', '2022-01-25 06:02:43', 1, NULL, 0, 0, 7, '-', '997501057', '1', 'Natural', '-', 'NULL', NULL, NULL, 0, 1, NULL, NULL, NULL),
(837, 1, '48216995', '', 'OLENCA GIULIANNA CUEVA TORRES', NULL, NULL, 'av. tullumayo 872, sol del oriente hotel', 'av. tullumayo 872, sol del oriente hotel', '2022-03-05 09:53:42', 1, NULL, 0, 0, 7, '-', '990847962', '1', 'Natural', '-', 'b', NULL, NULL, 0, 1, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proceso`
--

CREATE TABLE `proceso` (
  `id` int(11) NOT NULL,
  `id_habitacion` int(11) DEFAULT NULL,
  `id_tarifa` int(11) DEFAULT NULL,
  `id_cliente` int(11) DEFAULT NULL,
  `precio` double NOT NULL DEFAULT '0',
  `cant_noche` float NOT NULL DEFAULT '1',
  `cant_horas` float DEFAULT NULL,
  `dinero_dejado` double NOT NULL DEFAULT '0',
  `id_tipo_pago` int(11) DEFAULT NULL,
  `fecha_entrada` datetime DEFAULT NULL,
  `fecha_salida` datetime DEFAULT NULL,
  `total` double NOT NULL DEFAULT '0',
  `id_usuario` int(11) DEFAULT NULL,
  `cant_personas` double DEFAULT NULL,
  `id_caja` int(11) DEFAULT NULL,
  `estado` int(11) NOT NULL DEFAULT '0',
  `fecha_creada` datetime DEFAULT NULL,
  `cantidad` int(11) NOT NULL DEFAULT '1',
  `observacion` varchar(255) DEFAULT NULL,
  `pagado` int(11) NOT NULL DEFAULT '1',
  `nro_operacion` varchar(25) DEFAULT NULL,
  `nro_folio` varchar(25) NOT NULL DEFAULT '-',
  `extra` float NOT NULL DEFAULT '0',
  `tarjeta_e` varchar(25) NOT NULL DEFAULT 'Entregada',
  `comprobante` varchar(65) NOT NULL DEFAULT 'no',
  `credito` int(11) NOT NULL DEFAULT '0',
  `reserva` int(11) NOT NULL DEFAULT '0',
  `id_tipo_comprobante` int(11) DEFAULT NULL,
  `id_comisionista` int(11) DEFAULT NULL,
  `tipo_servicio` int(11) NOT NULL DEFAULT '1',
  `moneda` varchar(30) NOT NULL DEFAULT 'PEN',
  `descuento` float NOT NULL DEFAULT '0',
  `mensual` int(11) NOT NULL DEFAULT '0',
  `clave_transaccion` varchar(255) DEFAULT NULL,
  `Agencia` text,
  `numero_pasajeros` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `proceso`
--

INSERT INTO `proceso` (`id`, `id_habitacion`, `id_tarifa`, `id_cliente`, `precio`, `cant_noche`, `cant_horas`, `dinero_dejado`, `id_tipo_pago`, `fecha_entrada`, `fecha_salida`, `total`, `id_usuario`, `cant_personas`, `id_caja`, `estado`, `fecha_creada`, `cantidad`, `observacion`, `pagado`, `nro_operacion`, `nro_folio`, `extra`, `tarjeta_e`, `comprobante`, `credito`, `reserva`, `id_tipo_comprobante`, `id_comisionista`, `tipo_servicio`, `moneda`, `descuento`, `mensual`, `clave_transaccion`, `Agencia`, `numero_pasajeros`) VALUES
(527, 51, 1, 747, 70, 4, 96, 0, 1, '2021-09-07 07:58:00', '2021-09-11 11:26:54', 280, 8, 1, 13, 1, '2021-09-08 06:00:13', 1, 'NULL', 1, NULL, 'T-000018', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 1),
(545, 51, 1, 760, 42, 1, 24, 0, 1, '2021-09-15 12:16:28', '2021-09-15 12:19:34', 42, 8, 1, 13, 1, '2021-09-15 10:19:18', 1, 'NULL', 1, NULL, 'T-000029', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 1),
(551, 51, 1, 740, 33, 1, 24, 0, 1, '2021-09-19 10:34:47', '2021-09-19 10:37:50', 33, 8, 1, 13, 1, '2021-09-19 08:37:34', 1, 'NULL', 1, NULL, 'T-000034', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 0),
(567, 51, 1, 744, 156, 1, 24, 0, 1, '2021-09-23 12:50:55', '2021-09-26 13:01:05', 263.9, 8, 1, 13, 1, '2021-09-26 10:57:02', 1, 'NULL', 1, NULL, 'T-000051', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 0),
(568, 51, 1, 777, 70, 1, 24, 0, 1, '2021-09-27 12:26:29', '2021-09-27 12:28:21', 70, 8, 1, 13, 1, '2021-09-27 10:27:44', 1, 'NULL', 1, NULL, 'T-000054', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 0),
(586, 91, 1, 791, 144, 1, 24, 0, 2, '2022-01-01 09:58:25', '2022-01-01 22:20:55', 273, 2, 1, 14, 1, '2022-01-01 09:13:17', 1, 'LLEGO EL 31/12 A LAS 11:00 PM', 1, NULL, 'T-000006', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, 'NO', 1),
(587, 84, 3, 793, 120, 4, 96, 0, 2, '2022-01-01 17:07:13', '2022-01-06 14:47:47', 600, 10, 1, 14, 1, '2022-01-01 16:26:32', 1, 'NULL', 1, NULL, 'T-000017', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 2),
(588, 90, 4, 794, 150, 1, 24, 0, 1, '2022-01-01 17:48:14', '2022-01-02 13:01:08', 150, 10, 1, 14, 1, '2022-01-01 17:05:12', 1, 'girar factura: ruc  20604275513', 1, NULL, 'T-000007', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 3),
(589, 87, 2, 797, 100, 6, 144, 0, 1, '2022-01-02 07:10:04', '2022-01-10 11:43:01', 800, 10, 1, 14, 1, '2022-01-02 06:17:13', 1, 'NULL', 1, NULL, 'T-000023', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 3),
(590, 83, 2, 798, 150, 1, 24, 0, 1, '2022-01-02 12:48:54', '2022-01-03 15:31:44', 150, 2, 1, 14, 1, '2022-01-02 11:52:35', 1, 'DOS ADULTOS Y DOS NIÑOS', 1, NULL, 'T-000008', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, 'NO', 4),
(591, 88, 2, 801, 150, 2, 48, 0, 1, '2022-01-02 18:13:56', '2022-01-05 08:13:54', 474.5, 10, 1, 14, 1, '2022-01-02 17:21:30', 1, 'NULL', 1, NULL, 'T-000014', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 3),
(592, 90, 2, 802, 150, 3, 72, 0, 1, '2022-01-03 10:57:53', '2022-01-06 05:50:19', 450, 2, 1, 16, 1, '2022-01-03 10:02:45', 1, 'NO', 1, NULL, 'T-000016', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, 'NO', 2),
(593, 91, 3, 803, 120, 3, 72, 0, 1, '2022-01-03 11:03:05', '2022-01-06 05:47:14', 361, 2, 1, 16, 1, '2022-01-03 10:06:02', 1, 'NO', 1, NULL, 'T-000016', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, 'NO', 2),
(594, 89, 1, 805, 120, 1, 24, 0, 1, '2022-01-03 20:23:48', '2022-01-04 08:42:21', 120, 10, 1, 18, 1, '2022-01-03 19:38:42', 1, 'NULL', 1, NULL, 'T-000009', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 2),
(595, 92, 1, 807, 120, 1, 24, 0, 1, '2022-01-03 20:38:52', '2022-01-04 08:42:44', 120, 10, 1, 18, 1, '2022-01-03 19:41:15', 1, 'NULL', 1, NULL, 'T-0000010', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 2),
(596, 83, 2, 811, 130, 1, 24, 0, 1, '2022-01-03 20:41:46', '2022-01-04 20:53:06', 130, 10, 1, 18, 1, '2022-01-03 19:45:59', 1, 'NULL', 1, NULL, 'T-000011', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 4),
(597, 85, 2, 813, 140, 5, 144, 0, 1, '2022-01-04 00:12:57', '2022-01-10 00:06:43', 700, 10, 1, 18, 1, '2022-01-03 23:16:23', 1, 'NULL', 1, NULL, 'T-000021', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 2),
(598, 86, 2, 815, 140, 5, 144, 0, 1, '2022-01-04 00:16:26', '2022-01-10 00:07:28', 700, 10, 1, 18, 1, '2022-01-03 23:19:05', 1, 'NULL', 1, NULL, 'T-000022', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 2),
(599, 83, 4, 816, 150, 1, 24, 0, 1, '2022-01-04 23:07:44', '2022-01-05 08:11:33', 150, 10, 1, 19, 1, '2022-01-04 22:10:11', 1, 'NULL', 1, NULL, 'T-000013', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, 'NO', 3),
(600, 89, 1, 778, 80, 1, 24, 0, 1, '2022-01-04 23:10:27', '2022-01-05 08:10:15', 80, 10, 1, 19, 1, '2022-01-04 22:11:45', 1, 'NULL', 1, NULL, 'T-000012', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 1),
(601, 92, 1, 778, 80, 1, 24, 0, 1, '2022-01-07 00:45:40', '2022-01-07 07:17:57', 80, 10, 1, 25, 1, '2022-01-06 23:47:35', 1, 'NULL', 1, NULL, 'T-000018', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 1),
(602, 89, 2, 818, 100, 2, 48, 0, 1, '2022-01-07 21:09:06', '2022-01-12 07:24:37', 300, 10, 1, 26, 1, '2022-01-07 20:11:51', 1, 'NULL', 1, NULL, 'F-000001', 0, 'Entregada', '3', 1, 0, 3, 0, 1, 'PEN', 0, 0, NULL, 'PERU ENCANTOS', 2),
(603, 89, NULL, 818, 0, 1, NULL, 0, 1, '2022-01-10 09:01:00', '2022-01-11 10:00:00', 0, 10, 1, NULL, 4, '2022-01-07 20:16:56', 1, 'RE INGRESO', 1, NULL, '-', 0, 'Entregada', 'no', 0, 1, NULL, NULL, 1, 'PEN', 0, 0, NULL, 'PERU ENCANTOS', 2),
(605, 83, 1, 821, 120, 4, 96, 0, 1, '2022-01-07 21:29:16', '2022-01-12 07:22:34', 480, 10, 1, 26, 1, '2022-01-07 20:36:15', 1, 'NULL', 1, NULL, 'T-000026', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 3),
(606, 88, 2, 823, 150, 2, 48, 0, 1, '2022-01-08 23:56:22', '2022-01-11 11:43:04', 450, 10, 1, 29, 1, '2022-01-08 22:59:35', 1, 'NULL', 1, NULL, 'T-000025', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 3),
(607, 90, 4, 826, 170, 1, 24, 0, 1, '2022-01-08 23:59:42', '2022-01-09 21:36:13', 170, 10, 1, 29, 1, '2022-01-08 23:04:31', 1, 'NULL', 1, NULL, 'T-000020', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 4),
(608, 91, 1, 828, 120, 1, 24, 0, 1, '2022-01-09 06:57:20', '2022-01-09 21:35:21', 120, 10, 1, 29, 1, '2022-01-09 06:00:04', 1, 'NULL', 1, NULL, 'T-000019', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 2),
(609, 91, 2, 830, 140, 1, 24, 0, 1, '2022-01-10 00:07:48', '2022-01-10 12:05:51', 140, 10, 1, 32, 1, '2022-01-09 23:12:55', 1, 'NULL', 1, NULL, 'T-000024', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 2),
(610, 86, 3, 831, 140, 1, 24, 0, 1, '2022-01-10 12:07:41', '2022-01-25 06:58:53', 340, 2, 1, 33, 1, '2022-01-10 11:12:09', 1, 'YUDER GONZALES SOTO', 1, NULL, 'F-000003', 0, 'Entregada', '3', 1, 0, 3, 0, 1, 'PEN', 0, 0, NULL, 'NO', 1),
(611, 88, NULL, 823, 0, 1, NULL, 150, 1, '2022-01-12 12:01:00', '2022-01-13 12:00:00', 0, 2, 1, NULL, 4, '2022-01-11 10:46:14', 1, 'RE INGRESO', 1, NULL, '-', 0, 'Entregada', 'no', 0, 1, NULL, NULL, 1, 'PEN', 0, 0, NULL, 'NO', 3),
(612, 87, 1, 832, 120, 1, 24, 0, 1, '2022-01-12 10:49:13', '2022-01-12 10:50:03', 120, 2, 1, 36, 1, '2022-01-12 09:49:35', 1, 'NULL', 1, NULL, 'T-000027', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 0),
(613, 91, 1, 833, 120, 1, 24, 0, 1, '2022-01-12 14:26:12', '2022-01-13 09:04:19', 120, 2, 1, 36, 1, '2022-01-12 13:27:27', 1, 'CON FACTURA', 1, NULL, 'T-000029', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, 'NO', 1),
(614, 92, 1, 834, 120, 1, 24, 0, 1, '2022-01-12 15:54:55', '2022-01-13 08:02:26', 120, 10, 1, 37, 1, '2022-01-12 14:57:11', 1, 'girar factura: ruc 20605977406', 1, NULL, 'T-000028', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 1),
(615, 72, 1, 835, 70, 1, 24, 0, 1, '2022-01-12 22:53:25', '2022-01-13 10:26:57', 70, 10, 1, 37, 1, '2022-01-12 21:58:56', 1, 'SIN DESAYUNO NI FACTURA ', 1, NULL, 'T-000030', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 70, 0, NULL, '', 1),
(616, 89, 1, 818, 70, 1, 24, 0, 1, '2022-01-13 05:30:14', '2022-01-14 06:58:46', 70, 2, 1, 38, 1, '2022-01-13 06:21:56', 1, 'INGRESO /MEDIA TARIFA ', 1, NULL, 'F-000002', 0, 'Entregada', '3', 1, 0, 3, 0, 1, 'PEN', 0, 0, NULL, 'PERU ENCANTOS', 2),
(617, 72, 1, 832, 120, 1, 24, 0, 1, '2022-01-14 14:47:19', '2022-01-14 14:52:11', 134, 2, 1, 39, 1, '2022-01-14 13:48:09', 1, 'NULL', 1, NULL, 'T-000032', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, 'NO', 1),
(618, 91, 1, 836, 90, 1, 24, 0, 1, '2022-01-24 06:59:33', '2022-01-25 07:03:45', 90, 11, 1, 40, 1, '2022-01-25 06:02:43', 1, 'NULL', 1, NULL, 'T-000032', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, '', 1),
(637, 71, 1, 832, 100, 1, 24, 0, 1, '2022-03-07 12:15:51', '2022-03-08 12:00:00', 0, 2, 1, 42, 0, '2022-03-07 11:15:59', 1, 'HGKJH', 1, NULL, 'NULL', 0, 'Entregada', 'NULL', 1, 0, NULL, 0, 1, 'PEN', 0, 0, NULL, 'PERU ENCANTOS', 2),
(639, 72, 1, 721, 120, 3, 72, 0, 1, '2022-03-21 16:32:16', '2022-03-21 16:40:50', 363.5, 2, 1, 42, 1, '2022-03-21 16:37:27', 1, 'aaaa', 1, NULL, 'T-000033', 0, 'Entregada', '1', 1, 0, 1, 0, 1, 'PEN', 0, 0, NULL, 'latam', 1),
(640, 74, NULL, 721, 0, 2, NULL, 1, 1, '2022-03-21 12:01:00', '2022-03-24 12:00:00', 0, 2, 1, NULL, 3, '2022-03-21 16:52:31', 1, 'Q', 1, NULL, '-', 0, 'Entregada', 'no', 0, 1, NULL, NULL, 1, 'PEN', 0, 0, NULL, '1', 1),
(641, 75, NULL, 837, 0, 2, NULL, 100, 1, '2022-03-21 12:01:00', '2022-03-23 12:00:00', 0, 2, 1, NULL, 4, '2022-03-21 16:53:55', 1, '11', 1, NULL, '-', 0, 'Entregada', 'no', 0, 1, NULL, NULL, 1, 'PEN', 0, 0, NULL, '1', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proceso_cambio`
--

CREATE TABLE `proceso_cambio` (
  `id` int(11) NOT NULL,
  `id_proceso` int(11) NOT NULL,
  `id_habitacion` int(11) NOT NULL,
  `id_tarifa` int(11) NOT NULL,
  `precio_cambio` float(10,2) NOT NULL,
  `cant_noches` int(10) NOT NULL,
  `total` float(10,2) NOT NULL,
  `fecha_cambio` datetime NOT NULL,
  `fecha_salida` datetime NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `proceso_cambio`
--

INSERT INTO `proceso_cambio` (`id`, `id_proceso`, `id_habitacion`, `id_tarifa`, `precio_cambio`, `cant_noches`, `total`, `fecha_cambio`, `fecha_salida`) VALUES
(0, 610, 84, 1, 100.00, 2, 200.00, '2022-01-10 00:00:00', '2022-01-12 00:00:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proceso_pago`
--

CREATE TABLE `proceso_pago` (
  `id` int(11) NOT NULL,
  `monto` float NOT NULL DEFAULT '0',
  `nro_operacion` varchar(25) DEFAULT NULL,
  `id_tipopago` int(11) DEFAULT NULL,
  `id_proceso` int(11) DEFAULT NULL,
  `id_caja` int(11) DEFAULT NULL,
  `fecha_creada` datetime DEFAULT NULL,
  `aval` varchar(255) DEFAULT NULL,
  `cantidad` int(11) NOT NULL DEFAULT '1',
  `fecha_entrada` datetime DEFAULT NULL,
  `fecha_salida` datetime DEFAULT NULL,
  `pagado` int(11) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `proceso_pago`
--

INSERT INTO `proceso_pago` (`id`, `monto`, `nro_operacion`, `id_tipopago`, `id_proceso`, `id_caja`, `fecha_creada`, `aval`, `cantidad`, `fecha_entrada`, `fecha_salida`, `pagado`) VALUES
(203, 30, '-', 1, 502, 13, '2021-09-03 11:18:12', NULL, 1, NULL, NULL, 1),
(204, 30, '-', 1, 502, 13, '2021-09-03 11:35:09', NULL, 1, NULL, NULL, 1),
(205, 0, '', 1, 504, 13, '2021-09-03 11:47:41', NULL, 1, NULL, NULL, 1),
(206, 30, '-', 1, 504, 13, '2021-09-03 11:52:42', NULL, 1, NULL, NULL, 1),
(207, 480, '-', 1, 498, 13, '2021-09-03 12:03:42', NULL, 1, NULL, NULL, 1),
(208, 255, '-', 1, 497, 13, '2021-09-04 07:04:19', NULL, 1, NULL, NULL, 1),
(210, 0, '-', 1, 498, 13, '2021-09-04 12:41:35', NULL, 1, NULL, NULL, 1),
(211, 0, '', 1, 509, 13, '2021-09-05 13:16:17', NULL, 1, NULL, NULL, 1),
(212, 150, '-', 2, 509, 13, '2021-09-06 06:35:13', NULL, 1, NULL, NULL, 1),
(213, 80, '-', 1, 506, 13, '2021-09-06 06:43:37', NULL, 1, NULL, NULL, 1),
(214, 80, '-', 1, 505, 13, '2021-09-06 06:45:02', NULL, 1, NULL, NULL, 1),
(215, 100, '-', 1, 507, 13, '2021-09-06 06:46:32', NULL, 1, NULL, NULL, 1),
(216, 180, '-', 1, 510, 13, '2021-09-06 07:13:52', NULL, 1, NULL, NULL, 1),
(217, 0, '-', 1, 510, 13, '2021-09-06 07:15:01', NULL, 1, NULL, NULL, 1),
(218, 120, '-', 1, 511, 13, '2021-09-06 07:19:49', NULL, 1, NULL, NULL, 1),
(219, 100, '-', 1, 513, 13, '2021-09-06 07:37:53', NULL, 1, NULL, NULL, 1),
(224, 600, '-', 1, 516, 13, '2021-09-06 13:33:11', NULL, 1, NULL, NULL, 1),
(230, 120, '-', 1, 519, 13, '2021-09-07 09:15:42', NULL, 1, NULL, NULL, 1),
(231, 140, '-', 2, 522, 13, '2021-09-07 10:07:59', NULL, 1, NULL, NULL, 1),
(232, 520, '-', 3, 501, 13, '2021-09-07 10:22:35', NULL, 1, NULL, NULL, 1),
(233, 100, '-', 1, 523, 13, '2021-09-07 11:08:59', NULL, 1, NULL, NULL, 1),
(234, 120, '-', 1, 524, 13, '2021-09-07 11:11:28', NULL, 1, NULL, NULL, 1),
(235, 0, '-', 1, 524, 13, '2021-09-07 11:12:21', NULL, 1, NULL, NULL, 1),
(236, 0, '-', 1, 524, 13, '2021-09-07 11:13:38', NULL, 1, NULL, NULL, 1),
(237, 0, '-', 1, 524, 13, '2021-09-07 11:14:26', NULL, 1, NULL, NULL, 1),
(238, 120, '-', 1, 525, 13, '2021-09-07 11:19:43', NULL, 1, NULL, NULL, 1),
(239, 180, '-', 1, 528, 13, '2021-09-08 06:42:56', NULL, 1, NULL, NULL, 1),
(240, 30, '-', 1, 531, 13, '2021-09-09 12:35:55', NULL, 1, NULL, NULL, 1),
(241, 90, '-', 1, 533, 13, '2021-09-10 04:11:43', NULL, 1, NULL, NULL, 1),
(242, 400, '-', 2, 520, 13, '2021-09-10 10:55:42', NULL, 1, NULL, NULL, 1),
(243, 90, '-', 1, 532, 13, '2021-09-10 14:06:54', NULL, 1, NULL, NULL, 1),
(244, 100, '', 1, 535, 13, '2021-09-10 19:56:32', NULL, 1, NULL, NULL, 1),
(245, 280, '-', 1, 526, 13, '2021-09-11 09:26:11', NULL, 1, NULL, NULL, 1),
(246, 280, '-', 1, 527, 13, '2021-09-11 09:26:54', NULL, 1, NULL, NULL, 1),
(247, 100, '-', 1, 537, 13, '2021-09-11 09:40:27', NULL, 1, NULL, NULL, 1),
(248, 100, '-', 1, 536, 13, '2021-09-11 09:41:05', NULL, 1, NULL, NULL, 1),
(249, 150, '-', 1, 534, 13, '2021-09-11 09:52:03', NULL, 1, NULL, NULL, 1),
(250, 400, '-', 1, 512, 13, '2021-09-11 09:53:10', NULL, 1, NULL, NULL, 1),
(251, 540, '-', 1, 530, 13, '2021-09-13 11:13:38', NULL, 1, NULL, NULL, 1),
(252, 400, '-', 1, 529, 13, '2021-09-13 11:15:30', NULL, 1, NULL, NULL, 1),
(253, 100, '-', 2, 541, 13, '2021-09-15 09:20:11', NULL, 1, NULL, NULL, 1),
(254, 100, '-', 1, 539, 13, '2021-09-15 09:22:30', NULL, 1, NULL, NULL, 1),
(255, 300, '-', 2, 543, 13, '2021-09-15 09:23:25', NULL, 1, NULL, NULL, 1),
(256, 240, '-', 1, 538, 13, '2021-09-15 09:24:38', NULL, 1, NULL, NULL, 1),
(257, 42, '-', 1, 545, 13, '2021-09-15 10:19:34', NULL, 1, NULL, NULL, 1),
(258, 240, '-', 1, 540, 13, '2021-09-15 10:24:05', NULL, 1, NULL, NULL, 1),
(259, 600, '-', 1, 542, 13, '2021-09-16 06:43:23', NULL, 1, NULL, NULL, 1),
(260, 120, '-', 1, 547, 13, '2021-09-17 11:16:37', NULL, 1, NULL, NULL, 1),
(261, 110, '-', 2, 548, 13, '2021-09-19 05:34:24', NULL, 1, NULL, NULL, 1),
(262, 33, '-', 1, 551, 13, '2021-09-19 08:37:50', NULL, 1, NULL, NULL, 1),
(263, 400, '-', 1, 549, 13, '2021-09-21 11:10:46', NULL, 1, NULL, NULL, 1),
(264, 320, '-', 1, 552, 13, '2021-09-21 11:13:39', NULL, 1, NULL, NULL, 1),
(265, 270, '-', 1, 550, 13, '2021-09-21 11:15:55', NULL, 1, NULL, NULL, 1),
(266, 540, '-', 1, 544, 13, '2021-09-21 12:52:04', NULL, 1, NULL, NULL, 1),
(267, 800, '-', 1, 546, 13, '2021-09-21 12:57:45', NULL, 1, NULL, NULL, 1),
(268, 0, '', 1, 556, 13, '2021-09-22 05:41:33', NULL, 1, NULL, NULL, 1),
(269, 140, '-', 1, 556, 13, '2021-09-22 10:34:28', NULL, 1, NULL, NULL, 1),
(270, 500, '-', 1, 554, 13, '2021-09-23 12:08:41', NULL, 1, NULL, NULL, 1),
(271, 110, NULL, 1, 555, 13, '2021-09-23 12:14:26', NULL, 1, '2021-09-24 12:00:00', '2021-09-25 12:00:00', 1),
(272, 110, '-', 1, 555, 13, '2021-09-23 12:15:03', NULL, 1, NULL, NULL, 1),
(273, 160, '-', 1, 561, 13, '2021-09-24 09:43:50', NULL, 1, NULL, NULL, 1),
(274, 110, '-', 2, 560, 13, '2021-09-24 09:48:12', NULL, 1, NULL, NULL, 1),
(275, 128, '-', 1, 559, 13, '2021-09-24 09:56:21', NULL, 1, NULL, NULL, 1),
(276, 127, '-', 1, 558, 13, '2021-09-24 09:56:59', NULL, 1, NULL, NULL, 1),
(277, 94, '-', 1, 563, 13, '2021-09-24 09:57:41', NULL, 1, NULL, NULL, 1),
(278, 100, '', 1, 564, 13, '2021-09-24 22:03:18', NULL, 1, NULL, NULL, 1),
(279, 0, '-', 1, 564, 13, '2021-09-25 05:35:13', NULL, 1, NULL, NULL, 1),
(280, 100, '-', 1, 562, 13, '2021-09-25 05:39:31', NULL, 1, NULL, NULL, 1),
(281, 480, '-', 1, 553, 13, '2021-09-25 07:24:36', NULL, 1, NULL, NULL, 1),
(282, 156, '-', 1, 567, 13, '2021-09-26 11:01:05', NULL, 1, NULL, NULL, 1),
(283, 160, '-', 1, 566, 13, '2021-09-27 10:21:51', NULL, 1, NULL, NULL, 1),
(284, 130, '-', 1, 565, 13, '2021-09-27 10:22:51', NULL, 1, NULL, NULL, 1),
(285, 70, '-', 1, 568, 13, '2021-09-27 10:28:21', NULL, 1, NULL, NULL, 1),
(286, 800, '-', 1, 557, 13, '2021-09-27 10:38:19', NULL, 1, NULL, NULL, 1),
(287, 0, '-', 2, 572, 13, '2021-09-27 16:51:31', NULL, 1, NULL, NULL, 1),
(288, 0, '-', 2, 573, 13, '2021-09-27 16:53:41', NULL, 1, NULL, NULL, 1),
(289, 300, '-', 2, 573, 14, '2021-09-29 17:16:30', NULL, 1, NULL, NULL, 1),
(290, 240, '-', 1, 569, 14, '2021-09-29 17:20:50', NULL, 1, NULL, NULL, 1),
(291, 300, '-', 2, 572, 14, '2021-09-29 17:36:32', NULL, 1, NULL, NULL, 1),
(292, 0, '', 1, 575, 14, '2021-09-29 23:21:31', NULL, 1, NULL, NULL, 1),
(293, 0, '', 1, 577, 14, '2021-10-01 19:54:54', NULL, 1, NULL, NULL, 1),
(294, 200, '-', 1, 575, 14, '2021-10-01 19:56:44', NULL, 1, NULL, NULL, 1),
(295, 80, '-', 1, 576, 14, '2021-10-01 20:08:59', NULL, 1, NULL, NULL, 1),
(296, 0, '', 1, 578, 14, '2021-10-01 20:33:09', NULL, 1, NULL, NULL, 1),
(297, 0, '', 1, 579, 14, '2021-10-01 20:35:49', NULL, 1, NULL, NULL, 1),
(299, 0, NULL, NULL, 580, 14, '2021-10-02 11:55:11', NULL, 1, '2021-10-03 12:00:00', '2021-10-04 12:00:00', 0),
(300, 120, '-', 1, 577, 14, '2021-10-02 11:57:15', NULL, 1, NULL, NULL, 1),
(302, 120, '-', 2, 579, 14, '2021-10-02 21:46:42', NULL, 1, NULL, NULL, 1),
(303, 0, '', 1, 587, 14, '2022-01-01 16:26:32', NULL, 1, NULL, NULL, 1),
(304, 0, '', 1, 588, 14, '2022-01-01 17:05:12', NULL, 1, NULL, NULL, 1),
(305, 144, '-', 2, 586, 14, '2022-01-01 21:20:55', NULL, 1, NULL, NULL, 1),
(306, 0, '', 1, 589, 14, '2022-01-02 06:17:13', NULL, 1, NULL, NULL, 1),
(307, 150, '', 1, 590, 14, '2022-01-02 11:52:35', NULL, 1, NULL, NULL, 1),
(308, 150, '-', 1, 588, 14, '2022-01-02 12:01:08', NULL, 1, NULL, NULL, 1),
(309, 0, '', 1, 591, 14, '2022-01-02 17:21:30', NULL, 1, NULL, NULL, 1),
(310, 450, '', 1, 592, 16, '2022-01-03 10:02:45', NULL, 1, NULL, NULL, 1),
(311, 360, '', 1, 593, 16, '2022-01-03 10:06:02', NULL, 1, NULL, NULL, 1),
(312, 0, '-', 1, 590, 16, '2022-01-03 14:31:44', NULL, 1, NULL, NULL, 1),
(313, 0, '', 1, 594, 18, '2022-01-03 19:38:42', NULL, 1, NULL, NULL, 1),
(314, 0, '', 1, 595, 18, '2022-01-03 19:41:15', NULL, 1, NULL, NULL, 1),
(315, 0, '', 1, 596, 18, '2022-01-03 19:45:59', NULL, 1, NULL, NULL, 1),
(316, 0, '', 1, 597, 18, '2022-01-03 23:16:23', NULL, 1, NULL, NULL, 1),
(317, 0, '', 1, 598, 18, '2022-01-03 23:19:05', NULL, 1, NULL, NULL, 1),
(318, 120, '-', 1, 594, 18, '2022-01-04 07:42:21', NULL, 1, NULL, NULL, 1),
(319, 120, '-', 1, 595, 18, '2022-01-04 07:42:44', NULL, 1, NULL, NULL, 1),
(320, 600, '-', 1, 597, 18, '2022-01-04 13:10:27', NULL, 1, NULL, NULL, 1),
(321, 600, '-', 1, 598, 18, '2022-01-04 13:10:40', NULL, 1, NULL, NULL, 1),
(322, 130, '-', 1, 596, 18, '2022-01-04 19:53:06', NULL, 1, NULL, NULL, 1),
(323, 0, '', 1, 599, 19, '2022-01-04 22:10:11', NULL, 1, NULL, NULL, 1),
(324, 80, '-', 1, 600, 21, '2022-01-05 07:10:15', NULL, 1, NULL, NULL, 1),
(325, 150, '-', 1, 599, 21, '2022-01-05 07:11:33', NULL, 1, NULL, NULL, 1),
(326, 150, NULL, 1, 591, 21, '2022-01-05 07:13:30', NULL, 1, '2022-01-04 12:00:00', '2022-01-05 12:00:00', 1),
(327, 300, '-', 1, 591, 21, '2022-01-05 07:13:54', NULL, 1, NULL, NULL, 1),
(328, 0, '-', 1, 593, 24, '2022-01-06 04:46:32', NULL, 1, NULL, NULL, 1),
(329, 0, '-', 1, 593, 24, '2022-01-06 04:47:14', NULL, 1, NULL, NULL, 1),
(330, 0, '-', 1, 592, 24, '2022-01-06 04:50:19', NULL, 1, NULL, NULL, 1),
(331, 120, NULL, 2, 587, 24, '2022-01-06 13:44:51', NULL, 1, '2022-01-05 12:00:00', '2022-01-06 12:00:00', 1),
(332, 480, '-', 2, 587, 24, '2022-01-06 13:47:47', NULL, 1, NULL, NULL, 1),
(333, 80, '', 1, 601, 25, '2022-01-06 23:47:35', NULL, 1, NULL, NULL, 1),
(334, 0, '-', 1, 601, 25, '2022-01-07 06:17:57', NULL, 1, NULL, NULL, 1),
(335, 100, NULL, 1, 589, 27, '2022-01-08 13:35:54', NULL, 2, '2022-01-08 12:00:00', '2022-01-10 12:00:00', 1),
(336, 800, '-', 1, 589, 27, '2022-01-08 13:38:40', NULL, 1, NULL, NULL, 1),
(337, 300, '', 1, 606, 29, '2022-01-08 22:59:35', NULL, 1, NULL, NULL, 1),
(338, 170, '', 1, 607, 29, '2022-01-08 23:04:31', NULL, 1, NULL, NULL, 1),
(339, 120, '', 1, 608, 29, '2022-01-09 06:00:04', NULL, 1, NULL, NULL, 1),
(340, 0, '-', 1, 608, 32, '2022-01-09 20:35:21', NULL, 1, NULL, NULL, 1),
(341, 0, '-', 1, 607, 32, '2022-01-09 20:36:13', NULL, 1, NULL, NULL, 1),
(342, 100, '-', 1, 597, 32, '2022-01-09 23:06:43', NULL, 1, NULL, NULL, 1),
(343, 100, '-', 1, 598, 32, '2022-01-09 23:07:28', NULL, 1, NULL, NULL, 1),
(344, 140, '', 1, 609, 32, '2022-01-09 23:12:55', NULL, 1, NULL, NULL, 1),
(345, 0, '-', 1, 589, 33, '2022-01-10 10:43:01', NULL, 1, NULL, NULL, 1),
(346, 150, NULL, 1, 606, 33, '2022-01-10 10:50:35', NULL, 1, '2022-01-10 12:00:00', '2022-01-11 12:00:00', 1),
(347, 0, '-', 1, 609, 33, '2022-01-10 11:05:51', NULL, 1, NULL, NULL, 1),
(348, 100, NULL, 1, 602, 33, '2022-01-10 21:43:58', NULL, 1, '2022-01-09 12:00:00', '2022-01-10 12:00:00', 1),
(350, 150, '-', 1, 606, 35, '2022-01-11 10:42:45', NULL, 1, NULL, NULL, 1),
(351, 0, '-', 1, 606, 35, '2022-01-11 10:43:04', NULL, 1, NULL, NULL, 1),
(352, 480, '-', 1, 605, 35, '2022-01-12 06:22:34', NULL, 1, NULL, NULL, 1),
(353, 200, '-', 1, 602, 35, '2022-01-12 06:24:37', NULL, 1, NULL, NULL, 1),
(354, 120, '-', 1, 612, 36, '2022-01-12 09:50:03', NULL, 1, NULL, NULL, 1),
(355, 120, '', 1, 613, 36, '2022-01-12 13:27:27', NULL, 1, NULL, NULL, 1),
(356, 100, '', 1, 614, 37, '2022-01-12 14:57:11', NULL, 1, NULL, NULL, 1),
(357, 0, '', 1, 615, 37, '2022-01-12 21:58:56', NULL, 1, NULL, NULL, 1),
(358, 0, '', 1, 616, 38, '2022-01-13 06:21:56', NULL, 1, NULL, NULL, 1),
(359, 20, '-', 1, 614, 38, '2022-01-13 07:02:01', NULL, 1, NULL, NULL, 1),
(360, 0, '-', 1, 614, 38, '2022-01-13 07:02:26', NULL, 1, NULL, NULL, 1),
(361, 0, '-', 1, 613, 38, '2022-01-13 08:04:19', NULL, 1, NULL, NULL, 1),
(362, 70, '-', 1, 615, 38, '2022-01-13 09:26:57', NULL, 1, NULL, NULL, 1),
(363, 70, '-', 1, 616, 39, '2022-01-14 05:58:46', NULL, 1, NULL, NULL, 1),
(364, 120, '-', 1, 617, 39, '2022-01-14 13:51:47', NULL, 1, NULL, NULL, 1),
(365, 0, '-', 1, 617, 39, '2022-01-14 13:52:02', NULL, 1, NULL, NULL, 1),
(366, 0, '-', 1, 617, 39, '2022-01-14 13:52:11', NULL, 1, NULL, NULL, 1),
(367, 140, '-', 1, 610, 40, '2022-01-25 05:58:53', NULL, 1, NULL, NULL, 1),
(368, 90, '-', 1, 618, 40, '2022-01-25 06:03:45', NULL, 1, NULL, NULL, 1),
(375, 200, '', 1, 637, 42, '2022-03-07 11:15:59', NULL, 1, NULL, NULL, 1),
(376, 0, '', 1, 639, 42, '2022-03-21 16:37:27', NULL, 1, NULL, NULL, 1),
(377, 360, '-', 1, 639, 42, '2022-03-21 16:40:30', NULL, 1, NULL, NULL, 1),
(378, 0, '-', 1, 639, 42, '2022-03-21 16:40:44', NULL, 1, NULL, NULL, 1),
(379, 0, '-', 1, 639, 42, '2022-03-21 16:40:50', NULL, 1, NULL, NULL, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proceso_pago_comision`
--

CREATE TABLE `proceso_pago_comision` (
  `id` int(11) NOT NULL,
  `id_comisionista` int(11) DEFAULT NULL,
  `monto` float DEFAULT NULL,
  `fecha` date DEFAULT NULL,
  `fecha_creada` datetime DEFAULT NULL,
  `id_caja` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proceso_pago_fac_adelanto`
--

CREATE TABLE `proceso_pago_fac_adelanto` (
  `id` int(11) NOT NULL,
  `proceso_id` int(11) NOT NULL,
  `monto_total` double(11,2) NOT NULL DEFAULT '0.00',
  `fac_pago` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proceso_pago_multifac`
--

CREATE TABLE `proceso_pago_multifac` (
  `id` int(11) NOT NULL,
  `id_proceso` int(11) NOT NULL,
  `id_fac` int(11) NOT NULL,
  `totalventa` decimal(11,2) DEFAULT NULL,
  `pagado` int(11) NOT NULL DEFAULT '0',
  `habitacion_proceso_cuenta` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `proceso_pago_multifac`
--

INSERT INTO `proceso_pago_multifac` (`id`, `id_proceso`, `id_fac`, `totalventa`, `pagado`, `habitacion_proceso_cuenta`) VALUES
(5, 497, 16, 255.00, 0, 500),
(6, 506, 20, 80.00, 0, 507),
(8, 523, 41, 109.10, 0, 524),
(9, 533, 54, 90.00, 0, 532),
(10, 537, 59, 100.00, 0, 536),
(11, 544, 81, 547.00, 0, 554),
(12, 561, 87, 160.00, 0, 560),
(13, 559, 89, 128.00, 0, 558),
(14, 566, 97, 160.00, 0, 565),
(15, 594, 117, 120.00, 0, 596),
(16, 595, 118, 120.00, 0, 596);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proceso_sueldo`
--

CREATE TABLE `proceso_sueldo` (
  `id` int(11) NOT NULL,
  `id_sueldo` int(11) DEFAULT NULL,
  `monto` float DEFAULT NULL,
  `fecha` date DEFAULT NULL,
  `estado` int(11) NOT NULL DEFAULT '1',
  `tipo` int(11) NOT NULL DEFAULT '1',
  `id_caja` int(11) DEFAULT NULL,
  `fecha_creada` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proceso_venta`
--

CREATE TABLE `proceso_venta` (
  `id` int(11) NOT NULL,
  `id_producto` int(11) DEFAULT NULL,
  `id_operacion` int(11) DEFAULT NULL,
  `id_venta` int(11) DEFAULT NULL,
  `cantidad` int(11) DEFAULT NULL,
  `precio` double DEFAULT NULL,
  `subtotal` double NOT NULL,
  `total_igv` double NOT NULL,
  `total` double NOT NULL,
  `tipo_operacion` int(11) NOT NULL DEFAULT '1',
  `fecha_creada` datetime DEFAULT NULL,
  `id_caja` int(11) DEFAULT NULL,
  `id_usuario` int(11) DEFAULT NULL,
  `id_tipopago` int(11) DEFAULT NULL,
  `id_tipo_igv` int(11) NOT NULL,
  `id_clase` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `proceso_venta`
--

INSERT INTO `proceso_venta` (`id`, `id_producto`, `id_operacion`, `id_venta`, `cantidad`, `precio`, `subtotal`, `total_igv`, `total`, `tipo_operacion`, `fecha_creada`, `id_caja`, `id_usuario`, `id_tipopago`, `id_tipo_igv`, `id_clase`) VALUES
(28, 43, NULL, 27, 1, 3.5, 3.5, 0, 3.5, 1, '2021-09-01 15:24:11', 13, 2, 1, 20, NULL),
(29, 87, 504, 28, 1, 15, 15, 0, 15, 1, '2021-09-03 13:52:21', 13, 8, 1, 20, NULL),
(30, 73, 513, 29, 4, 10, 40, 0, 40, 1, '2021-09-06 09:37:40', 13, 8, 1, 20, NULL),
(34, 86, NULL, 33, 1, 4, 4, 0, 4, 1, '2021-09-08 08:51:09', 13, 8, 1, 20, NULL),
(36, 73, NULL, 35, 1, 10, 10, 0, 10, 1, '2021-09-09 15:01:27', 13, 8, 1, 20, NULL),
(37, 69, NULL, 35, 1, 10, 10, 0, 10, 1, '2021-09-09 15:01:27', 13, 8, 1, 20, NULL),
(38, 118, NULL, 36, 2, 1, 2, 0, 2, 1, '2021-09-16 11:56:52', 13, 8, 1, 20, NULL),
(39, 84, 546, 37, 3, 10, 30, 0, 30, 1, '2021-09-21 14:57:36', 13, 8, 1, 20, NULL),
(40, 118, 547, 38, 2, 1, 2, 0, 2, 1, '2021-09-17 13:16:14', 13, 8, 1, 20, NULL),
(41, 45, NULL, 39, 1, 5, 5, 0, 5, 1, '2021-09-23 13:12:07', 13, 8, 1, 20, NULL),
(42, 111, NULL, 39, 1, 1.5, 1.5, 0, 1.5, 1, '2021-09-23 13:12:07', 13, 8, 1, 20, NULL),
(43, 85, NULL, 40, 1, 10, 10, 0, 10, 1, '2021-09-24 12:29:35', 13, 8, 1, 20, NULL),
(44, 118, 572, 41, 1, 1, 1, 0, 1, 1, '2021-09-27 22:26:22', 14, 10, 1, 20, NULL),
(45, 118, NULL, 42, 1, 1, 1, 0, 1, 1, '2021-09-28 09:25:09', 14, 8, 1, 20, NULL),
(46, 118, NULL, 43, 11, 1, 11, 0, 11, 1, '2022-01-03 06:59:09', 15, 10, 1, 20, NULL),
(47, 118, 593, 44, 1, 1, 1, 0, 1, 1, '2022-01-03 16:51:45', 17, 9, 1, 20, NULL),
(48, 118, NULL, 45, 1, 1, 1, 0, 1, 1, '2022-01-03 20:47:05', 18, 10, 1, 20, NULL),
(49, 118, NULL, 46, 2, 1, 2, 0, 2, 1, '2022-01-07 00:51:11', 25, 10, 1, 20, NULL),
(50, 118, NULL, 47, 2, 1, 2, 0, 2, 1, '2022-01-09 00:07:56', 29, 10, 1, 20, NULL),
(51, 118, NULL, 48, 3, 1, 3, 0, 3, 1, '2022-01-09 17:29:26', 31, 9, 1, 20, NULL),
(52, 118, NULL, 49, 1, 1, 1, 0, 1, 1, '2022-01-13 07:04:40', 37, 10, 1, 20, NULL),
(53, 63, 617, 50, 1, 10, 4, 0, 4, 1, '0000-00-00 00:00:00', 39, 2, 1, 20, NULL),
(54, 86, 617, 50, 1, 4, 4, 0, 4, 1, '0000-00-00 00:00:00', 39, 2, 1, 20, NULL),
(55, 42, 637, 51, 1, 3.5, 3.5, 0, 3.5, 1, '2022-03-07 12:20:34', 42, 2, 1, 20, NULL),
(56, 42, 639, 52, 1, 3.5, 3.5, 0, 3.5, 1, '0000-00-00 00:00:00', 42, 2, 1, 20, NULL),
(57, 42, NULL, 53, 2, 3.5, 7, 0, 7, 1, '2022-03-21 16:46:20', 42, 2, 1, 20, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `producto`
--

CREATE TABLE `producto` (
  `id` int(11) NOT NULL,
  `codigo` varchar(10) DEFAULT NULL,
  `nombre` varchar(50) DEFAULT NULL,
  `marca` varchar(50) DEFAULT NULL,
  `descripcion` varchar(100) DEFAULT NULL,
  `presentacion` varchar(255) DEFAULT NULL,
  `precio_compra` double DEFAULT NULL,
  `precio_venta` double DEFAULT NULL,
  `stock` double NOT NULL DEFAULT '0',
  `id_proveedor` int(11) DEFAULT NULL,
  `fecha_creada` datetime DEFAULT NULL,
  `proveedor` varchar(255) DEFAULT NULL,
  `id_categoriap` int(11) DEFAULT NULL,
  `id_clase` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `producto`
--

INSERT INTO `producto` (`id`, `codigo`, `nombre`, `marca`, `descripcion`, `presentacion`, `precio_compra`, `precio_venta`, `stock`, `id_proveedor`, `fecha_creada`, `proveedor`, `id_categoriap`, `id_clase`) VALUES
(42, 'PRO-001', 'COCA COLA', 'NULL', 'NULL', '625ML', 0, 3.5, 10, 0, '2021-08-20 10:49:39', 'Mercado', 1, NULL),
(43, 'PRO-043', 'INCA KOLA', 'NULL', 'NULL', '625ML', 0, 3.5, 15, 0, '2021-08-21 09:17:16', 'Mercado', 1, NULL),
(44, 'PRO-044', 'AGUA SAN LUIS', 'NULL', 'NULL', '625ML', 0, 3, 15, 0, '2021-08-21 09:19:15', 'Mercado', 1, NULL),
(45, 'PRO-045', 'AGUA SAN LUIS 1LITRO', 'NULL', 'NULL', 'NULL', 0, 5, 6, 0, '2021-08-21 09:20:02', 'Mercado', 1, NULL),
(46, 'PRO-046', 'AGUA SAN MATEO ', 'NULL', 'NULL', '625ML', 0, 2.5, 15, 0, '2021-08-21 09:27:31', 'Mercado', 1, NULL),
(47, 'PRO-047', 'AGUA CIELO', 'NULL', 'NULL', 'NULL', 0, 2.5, 15, 0, '2021-08-22 23:19:44', 'MAKRO', 1, NULL),
(48, 'PRO-048', 'GATORADE BLUE  ', 'NULL', 'NULL', 'NULL', 0, 3.5, 15, 0, '2021-08-22 23:23:32', 'MAKRO', 1, NULL),
(49, 'PRO-049', 'GATORADE TROPICAL FRUIT ', 'NULL', 'NULL', 'NULL', 0, 3.5, 15, 0, '2021-08-22 23:24:32', 'MAKRO', 1, NULL),
(50, 'PRO-050', 'GATORADE MANDARINA ', 'NULL', 'NULL', 'NULL', 0, 3.5, 15, 0, '2021-08-22 23:25:10', 'MAKRO', 1, NULL),
(51, 'PRO-051', 'POWER ADE ', 'NULL', 'NULL', 'NULL', 0, 3, 15, 0, '2021-08-22 23:25:51', 'MAKRO', 1, NULL),
(52, 'PRO-052', 'POWER ADE AZUL ', 'NULL', 'NULL', 'NULL', 0, 3, 15, 0, '2021-08-22 23:27:49', 'MAKRO', 1, NULL),
(53, 'PRO-053', 'ELECTROLIGHT ', 'NULL', 'NULL', 'NULL', 0, 3.5, 15, 0, '2021-08-22 23:29:10', 'MAKRO', 1, NULL),
(54, 'PRO-054', 'BIO ALOE ', 'NULL', 'NULL', 'NULL', 0, 3.5, 15, 0, '2021-08-22 23:31:43', 'Mercado', 1, NULL),
(55, 'PRO-055', 'PEINE ', 'NULL', 'NULL', 'NULL', 0, 1, 12, 0, '2021-08-22 23:32:23', 'Mercado', 1, NULL),
(56, 'PRO-056', 'SHAMPOO DUO', 'NULL', 'NULL', 'NULL', 0, 2.5, 12, 0, '2021-08-22 23:33:18', 'Mercado', 1, NULL),
(57, 'PRO-057', 'SHAMPOO', 'NULL', 'NULL', 'NULL', 0, 2, 12, 0, '2021-08-22 23:33:59', 'Mercado', 1, NULL),
(58, 'PRO-058', 'LIPSTICK', 'NULL', 'NULL', 'NULL', 0, 8, 12, 0, '2021-08-22 23:36:38', 'Mercado', 1, NULL),
(59, 'PRO-059', 'MANTEQUILLA DE CACAO ', 'NULL', 'NULL', 'NULL', 0, 1.5, 12, 0, '2021-08-22 23:38:29', 'Mercado', 1, NULL),
(60, 'PRO-060', 'SANDWICH DE JAMON SIMPLE', 'NULL', 'NULL', 'NULL', 0, 4, 5, 0, '2021-08-23 12:49:28', 'HSO', 2, NULL),
(61, 'PRO-061', 'SANDWICH DE QUESO SIMPLE', 'NULL', 'NULL', 'NULL', 0, 4, 5, 0, '2021-08-23 12:51:19', 'HSO', 2, NULL),
(62, 'PRO-062', 'SANDWICH MIXTO(JAMON Y QUESO)', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 12:53:36', 'HSO', 2, NULL),
(63, 'PRO-063', 'SANDWICH TRIPLE(JAMON,QUESO,HUEVO)', 'NULL', 'NULL', 'NULL', 0, 10, 5, 0, '2021-08-23 12:56:41', 'HSO', 2, NULL),
(64, 'PRO-064', 'SANDWICH DE POLLO', 'NULL', 'NULL', 'NULL', 0, 10, 5, 0, '2021-08-23 12:58:09', 'HSO', 2, NULL),
(65, 'PRO-065', 'SANDWICH DE HUEVO SIMPLE', 'NULL', 'NULL', 'NULL', 0, 4, 5, 0, '2021-08-23 12:59:02', 'HSO', 2, NULL),
(66, 'PRO-066', 'ENSALADA DE FRUTAS (COPA)', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 13:01:33', 'HSO', 2, NULL),
(67, 'PRO-066', 'ENSALADA DE FRUTAS (COPA)', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 13:01:33', 'HSO', 2, NULL),
(68, 'PRO-066', 'ENSALADA DE FRUTAS (COPA PEQUEÃ‘A)', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 13:01:33', 'HSO', 2, NULL),
(69, 'PRO-066', 'ENSALADA DE FRUTAS (COPA GRANDE)', 'NULL', 'NULL', 'NULL', 0, 10, 5, 0, '2021-08-23 13:01:33', 'HSO', 2, NULL),
(70, 'PRO-066', 'ENSALADA DE FRUTAS (COPA)', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 13:01:33', 'HSO', 2, NULL),
(71, 'PRO-066', 'ENSALADA DE FRUTAS (COPA)', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 13:01:33', 'HSO', 2, NULL),
(72, 'PRO-066', 'ENSALADA DE FRUTAS (COPA)', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 13:01:33', 'HSO', 2, NULL),
(73, 'PRO-073', 'DIETA DE POLLO', 'NULL', 'NULL', 'NULL', 0, 10, 5, 0, '2021-08-23 13:06:03', 'HSO', 2, NULL),
(74, 'PRO-074', 'SOPA A LA MINUTA', 'NULL', 'NULL', 'NULL', 0, 15, 5, 0, '2021-08-23 13:07:11', 'HSO', 2, NULL),
(75, 'PRO-075', 'SOPA CRIOLLA', 'NULL', 'NULL', 'NULL', 0, 15, 5, 0, '2021-08-23 13:08:07', 'HSO', 2, NULL),
(76, 'PRO-076', 'CERVEZA CUSQUEÃ‘A', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 13:12:11', 'Mercado', 4, NULL),
(77, 'PRO-077', 'CORONA', 'NULL', 'NULL', 'NULL', 0, 5, 5, 0, '2021-08-23 13:12:37', 'Mercado', 4, NULL),
(78, 'PRO-078', 'STELLA', 'NULL', 'NULL', 'NULL', 0, 5, 5, 0, '2021-08-23 13:12:58', 'Mercado', 4, NULL),
(79, 'PRO-079', 'CAFE CON LECHE', 'NULL', 'NULL', 'NULL', 0, 12, 5, 0, '2021-08-23 13:21:35', 'HSO', 2, NULL),
(80, 'PRO-080', 'CAFE', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 13:22:13', 'Mercado', 2, NULL),
(81, 'PRO-081', 'CHOCOLATE CALIENTE', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 13:23:05', 'HSO', 2, NULL),
(82, 'PRO-082', 'MATES O INFUSIONES', 'NULL', 'NULL', 'NULL', 0, 3, 5, 0, '2021-08-23 13:23:55', 'HSO', 2, NULL),
(83, 'PRO-083', 'LECHE EN VASO', 'NULL', 'NULL', 'NULL', 0, 10, 5, 0, '2021-08-23 13:25:48', 'Mercado', 2, NULL),
(84, 'PRO-084', 'DESAYUNO AMERICANO', 'NULL', 'NULL', 'NULL', 0, 10, 5, 0, '2021-08-23 13:33:22', 'Mercado', 2, NULL),
(85, 'PRO-085', 'DESAYUNO CONTINENTAL', 'NULL', 'NULL', 'NULL', 0, 10, 5, 0, '2021-08-23 13:33:56', 'HSO', 2, NULL),
(86, 'PRO-086', 'JUGO DE PAPAYA VASO', 'NULL', 'NULL', 'NULL', 0, 4, 5, 0, '2021-08-23 13:39:21', 'HSO', 2, NULL),
(87, 'PRO-087', 'JUEGO DE PAPAYA DE JARRA', 'NULL', 'NULL', 'NULL', 0, 15, 5, 0, '2021-08-23 13:40:03', 'HSO', 2, NULL),
(88, 'PRO-088', 'JUGO DE NARANJA VASO', 'NULL', 'NULL', 'NULL', 0, 5, 5, 0, '2021-08-23 13:40:41', 'HSO', 2, NULL),
(89, 'PRO-089', 'JUGO DE PIÃ‘A VASO', 'NULL', 'NULL', 'NULL', 0, 4, 5, 0, '2021-08-23 13:45:21', 'HSO', 2, NULL),
(90, 'PRO-090', 'JUGO DE PIÃ‘A JARA', 'NULL', 'NULL', 'NULL', 0, 15, 5, 0, '2021-08-23 13:45:53', 'HSO', 2, NULL),
(91, 'PRO-091', 'JUGO DE FRESA VASO', 'NULL', 'NULL', 'NULL', 0, 5, 5, 0, '2021-08-23 13:46:34', 'HSO', 2, NULL),
(92, 'PRO-092', 'JUGO DE FRESA JARRA', 'NULL', 'NULL', 'NULL', 0, 18, 5, 0, '2021-08-23 13:50:01', 'HSO', 2, NULL),
(93, 'PRO-093', 'BISTECK', 'NULL', 'NULL', 'NULL', 0, 12, 5, 0, '2021-08-23 13:52:03', 'HSO', 2, NULL),
(94, 'PRO-094', 'HUEVO FRITO (2)', 'NULL', 'NULL', 'NULL', 0, 5, 5, 0, '2021-08-23 13:52:34', 'Mercado', 2, NULL),
(95, 'PRO-095', 'HUEVO REVUELTO(2)', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 13:53:08', 'HSO', 2, NULL),
(96, 'PRO-096', 'HUEVO PASADO (2)', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 13:53:39', 'Mercado', 2, NULL),
(97, 'PRO-097', 'HUEVO DURO(2)', 'NULL', 'NULL', 'NULL', 0, 6, 5, 0, '2021-08-23 13:54:16', 'HSO', 2, NULL),
(98, 'PRO-098', 'HUEVO REVUELTO CON JAMON(2)', 'NULL', 'NULL', 'NULL', 0, 8, 5, 0, '2021-08-23 13:55:21', 'HSO', 2, NULL),
(99, 'PRO-099', 'HUEVO REVUELTO CON QUESO(2)', 'NULL', 'NULL', 'NULL', 0, 8, 5, 0, '2021-08-23 13:56:01', 'HSO', 2, NULL),
(101, 'PRO-101', 'PEINE', 'NULL', 'NULL', 'NULL', 0, 1, 5, 0, '2021-08-23 13:57:32', 'Mercado', 1, NULL),
(103, 'PRO-103', 'PRESTOBARBA 3 HOJAS', 'NULL', 'NULL', 'NULL', 0, 4.5, 5, 0, '2021-08-23 13:58:23', 'Mercado', 1, NULL),
(104, 'PRO-104', 'CASACAS PLUMA', 'NULL', 'NULL', 'NULL', 6, 12, 5, 0, '2021-08-23 13:59:28', 'Mercado', 3, NULL),
(105, 'PRO-105', 'LAVADO NORMAL', 'NULL', 'NULL', 'NULL', 3.5, 7, 5, 0, '2021-08-23 14:01:14', 'Mercado', 3, NULL),
(106, 'PRO-106', 'PASTA DENTAL DENTOS', 'NULL', 'NULL', 'NULL', 0, 4, 10, 0, '2021-08-24 16:48:48', 'Mercado', 1, NULL),
(107, 'PRO-107', 'REPELENTE', 'EXTREME', 'NULL', 'SACHET', 0, 3, 19, 0, '2021-09-13 10:49:40', 'Mercado', 1, NULL),
(108, 'PRO-108', 'DESODORANTE MUJER', 'NULL', 'NULL', 'NULL', 0, 2, 8, 0, '2021-09-13 10:50:51', 'Mercado', 1, NULL),
(109, 'PRO-109', 'BLOQUEADOR', 'NULL', 'NULL', 'NULL', 0, 2, 5, 0, '2021-09-13 10:56:33', 'Mercado', 1, NULL),
(110, 'PRO-110', 'CREMA PARA PEINAR', 'NULL', 'NULL', 'NULL', 0, 1.5, 20, 0, '2021-09-13 10:57:20', 'Mercado', 1, NULL),
(111, 'PRO-111', 'PAÃ‘ALES ', 'NULL', 'NULL', 'NULL', 0, 1.5, 3, 0, '2021-09-13 10:58:01', 'Mercado', 1, NULL),
(112, 'PRO-112', 'SAL DE AMDREWS', 'NULL', 'NULL', 'NULL', 0, 1.5, 28, 0, '2021-09-13 10:58:41', 'Mercado', 1, NULL),
(113, 'PRO-113', 'RASURADOR 3 HOJAS', 'NULL', 'NULL', 'NULL', 0, 4.5, 6, 0, '2021-09-13 10:59:32', 'Mercado', 1, NULL),
(114, 'PRO-114', 'PAÃ‘UELOS ELITE', 'NULL', 'NULL', 'NULL', 0, 1.5, 12, 0, '2021-09-13 11:00:10', 'Mercado', 1, NULL),
(115, 'PRO-115', 'MOCHILA', 'NULL', 'NULL', 'NULL', 5, 10, 20, 0, '2021-09-13 11:03:10', 'Mercado', 3, NULL),
(116, 'PRO-116', 'ZAPATILLAS', 'NULL', 'NULL', 'NULL', 6, 12, 20, 0, '2021-09-13 11:03:51', 'Mercado', 3, NULL),
(117, 'PRO-117', 'LAVADO EXPRESS', 'NULL', 'NULL', 'NULL', 5, 10, 20, 0, '2021-09-13 11:05:11', 'Mercado', 3, NULL),
(118, 'PRO-118', 'GALLETAS', 'NULL', 'NULL', 'NULL', 0, 1, 28, 0, '2021-09-16 09:55:57', 'Mercado', 1, NULL),
(119, 'PRO-119', 'VINO GRAN ROSE', 'TABERNERO ', 'SEMI SECO AFRUTADO', '750 ML', 13.45, 40, 2, 0, '2021-09-30 09:59:52', 'MAKRO', 4, NULL),
(120, 'PRO-120', 'CERVEZA CORONA EXTRA - LATA', 'CORONA', 'CERVEZA EN LATA ', '355 ML', 4.66, 10, 12, 0, '2021-09-30 10:03:48', 'MAKRO', 4, NULL),
(121, 'PRO-121', 'MIKE`S LIMONADA + VODKA ', 'MIKE`S', 'LIMONADA + VODKA', 'LATA ', 3.97, 10, 4, 0, '2021-09-30 10:07:21', 'MAKRO', 4, NULL),
(122, 'PRO-122', 'MIKE`S FRESA + JUGO DE LIMON + VODKA ', 'MIKE`S', ' FRESA + JUGO DE LIMON + VODKA ', '355', 3.97, 10, 4, 0, '2021-09-30 10:11:33', 'MAKRO', 4, NULL),
(123, 'PRO-123', 'CERVEZA HEINEKEN LATA', ' HEINEKEN', '330 ML', 'LATA', 3.98, 10, 6, 0, '2021-09-30 10:27:41', 'MAKRO', 4, NULL),
(124, 'PRO-124', 'CERVEZA TRES CRUCES LAGER LATA', 'TRES CRUCES ', 'LAGER ', '355 ML', 2.49, 10, 12, 0, '2021-09-30 10:42:39', 'MAKRO', 4, NULL),
(125, 'PRO-125', 'CERVEZA CUSQUEÃ‘A GOLDEN LAGER BOTELLA ', 'CUSQUEÃ‘A', 'BOTELLA VIDRIO ', '310 ML', 0, 10, 12, 0, '2021-09-30 10:50:08', 'MAKRO', 4, NULL),
(126, 'PRO-126', 'preservativo', 'varios', 'NULL', '3 und', 4, 10, 50, 0, '2021-10-01 09:46:41', 'FARMACIA', 1, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reserva`
--

CREATE TABLE `reserva` (
  `id` int(11) NOT NULL,
  `fecha_entrada` datetime DEFAULT NULL,
  `fecha_salida` datetime DEFAULT NULL,
  `id_habitacion` int(11) NOT NULL,
  `id_cliente` int(11) NOT NULL,
  `id_servicio` int(11) NOT NULL,
  `total` float NOT NULL DEFAULT '0',
  `acuenta` float NOT NULL DEFAULT '0',
  `id_caja` int(11) DEFAULT NULL,
  `id_usuario` int(11) DEFAULT NULL,
  `estado` int(11) NOT NULL DEFAULT '0',
  `fecha_creada` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reservaweb`
--

CREATE TABLE `reservaweb` (
  `id` int(11) NOT NULL,
  `fecha_ingreso` datetime DEFAULT NULL,
  `fecha_salida` datetime DEFAULT NULL,
  `id_habitacion` int(11) NOT NULL,
  `clave_transaccion` varchar(250) DEFAULT NULL,
  `paypal_datos` text,
  `total` double NOT NULL DEFAULT '0',
  `id_persona` int(11) DEFAULT NULL,
  `id_caja` int(11) DEFAULT NULL,
  `estado` varchar(50) DEFAULT NULL,
  `fecha_creada` datetime NOT NULL,
  `observacion` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `series`
--

CREATE TABLE `series` (
  `id_serie` int(11) NOT NULL,
  `id_comprobante` int(11) NOT NULL,
  `serie` varchar(45) NOT NULL,
  `numero_inicial` varchar(11) NOT NULL,
  `numero_final` varchar(11) NOT NULL,
  `estado` varchar(2) NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `series`
--

INSERT INTO `series` (`id_serie`, `id_comprobante`, `serie`, `numero_inicial`, `numero_final`, `estado`) VALUES
(1, 1, 'T001', '00000001', '99999999', '1'),
(2, 2, 'B001', '00000001', '99999999', '1'),
(3, 3, 'F001', '00000001', '99999999', '1'),
(4, 4, 'BC01', '00000001', '99999999', '1'),
(5, 4, 'FC01', '00000001', '99999999', '1'),
(6, 5, 'BD01', '00000001', '99999999', '1'),
(7, 5, 'FD01', '00000001', '99999999', '1');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sh_reserva`
--

CREATE TABLE `sh_reserva` (
  `id` int(11) NOT NULL,
  `nombre` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` int(11) NOT NULL DEFAULT '1',
  `estado` int(11) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sueldo`
--

CREATE TABLE `sueldo` (
  `id` int(11) NOT NULL,
  `id_usuario` int(11) DEFAULT NULL,
  `monto` double DEFAULT NULL,
  `estado` int(11) NOT NULL DEFAULT '1',
  `dia_pago` int(11) NOT NULL DEFAULT '1',
  `fecha_comienzo` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tarifa`
--

CREATE TABLE `tarifa` (
  `id` int(11) NOT NULL,
  `nombre` varchar(255) DEFAULT NULL,
  `estado` int(11) NOT NULL DEFAULT '1',
  `precio` float NOT NULL DEFAULT '100',
  `imagen` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `tarifa`
--

INSERT INTO `tarifa` (`id`, `nombre`, `estado`, `precio`, `imagen`) VALUES
(1, 'HABITACION SIMPLE ', 1, 120, 'simple.jpg'),
(2, 'HABITACION DOBLE', 1, 150, 'doble.jpg'),
(3, 'HABITACION MATRIMONIAL', 1, 140, 'matrimonial.jpg'),
(4, 'HABITACION TRIPLE', 1, 180, 'doble.jpg'),
(5, 'HABITACION FAMILIAR', 1, 200, 'matrimonial.jpg'),
(6, 'MULTIPLES', 1, 180, 'doble.jpg'),
(7, 'ADICIONAL', 1, 40, 'simple.jpg');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tarifa_habitacion`
--

CREATE TABLE `tarifa_habitacion` (
  `id` int(11) NOT NULL,
  `id_tarifa` int(11) DEFAULT NULL,
  `id_habitacion` int(11) DEFAULT NULL,
  `precio` double DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tipo_comprobante`
--

CREATE TABLE `tipo_comprobante` (
  `id` int(11) NOT NULL,
  `nombre` varchar(255) DEFAULT NULL,
  `cantidad` int(11) NOT NULL,
  `serie` varchar(45) NOT NULL,
  `numero_inicial` varchar(11) NOT NULL,
  `numero_final` varchar(11) NOT NULL,
  `iva` float NOT NULL,
  `estado` int(11) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `tipo_comprobante`
--

INSERT INTO `tipo_comprobante` (`id`, `nombre`, `cantidad`, `serie`, `numero_inicial`, `numero_final`, `iva`, `estado`) VALUES
(1, 'TICKET', 0, 'T001', '00000001', '99999999', 0, 1),
(2, 'BOLETA', 0, 'B001', '00000001', '99999999', 0, 1),
(3, 'FACTURA', 0, 'F001', '00000001', '99999999', 0, 1),
(4, 'NOTA CREDITO', 0, 'FC01', '00000001', '99999999', 0, 1),
(5, 'NOTA CREDITO', 0, 'BC01', '00000001', '99999999', 0, 1),
(6, 'NOTA DEBITO', 0, 'FD01', '00000001', '99999999', 0, 1),
(7, 'NOTA DEBITO', 0, 'BC01', '00000001', '99999999', 0, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tipo_documento`
--

CREATE TABLE `tipo_documento` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) DEFAULT NULL,
  `fecha_creada` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `tipo_documento`
--

INSERT INTO `tipo_documento` (`id`, `nombre`, `fecha_creada`) VALUES
(1, 'DNI', '2018-02-15 08:23:24'),
(2, 'CARNET EXTRANJERIA', '2018-02-15 09:24:24'),
(6, 'RUC', '2020-10-23 11:14:30'),
(7, 'PASAPORTE', '2022-01-05 14:40:36');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tipo_pago`
--

CREATE TABLE `tipo_pago` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) DEFAULT NULL,
  `fecha_creada` datetime DEFAULT NULL,
  `estado` int(11) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `tipo_pago`
--

INSERT INTO `tipo_pago` (`id`, `nombre`, `fecha_creada`, `estado`) VALUES
(1, 'EFECTIVO', '2018-02-15 09:25:24', 1),
(2, 'TARJETA DE DEBITO / CREDITO', '2018-02-15 09:25:24', 1),
(3, 'DEPOSITO', '2018-08-22 00:00:00', 1),
(4, 'CREDITO', '2019-04-30 00:00:00', 0),
(5, 'EFECTIVO Y TARJETA', NULL, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tiraje`
--

CREATE TABLE `tiraje` (
  `id` int(11) NOT NULL,
  `id_comprobante` int(11) NOT NULL,
  `fecha` date DEFAULT NULL,
  `nro_res_f` varchar(255) DEFAULT NULL,
  `nro_res` varchar(255) DEFAULT NULL,
  `serie` varchar(255) DEFAULT NULL,
  `del` int(11) NOT NULL DEFAULT '0',
  `al` int(11) NOT NULL DEFAULT '100',
  `utilizado` int(11) NOT NULL DEFAULT '0',
  `fecha_creada` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tmp`
--

CREATE TABLE `tmp` (
  `id_tmp` int(11) NOT NULL,
  `id_producto` int(11) DEFAULT NULL,
  `cantidad_tmp` int(11) DEFAULT NULL,
  `precio_tmp` double DEFAULT NULL,
  `sessionn_id` varchar(255) DEFAULT NULL,
  `tipo_operacion` int(11) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `tmp`
--

INSERT INTO `tmp` (`id_tmp`, `id_producto`, `cantidad_tmp`, `precio_tmp`, `sessionn_id`, `tipo_operacion`) VALUES
(2, 42, 1, 3.5, 'b7dd683b246d14356616d213fb7dd6be', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tmpweb`
--

CREATE TABLE `tmpweb` (
  `id` int(11) NOT NULL,
  `fecha_entrada` datetime NOT NULL,
  `fecha_salida` datetime NOT NULL,
  `id_habitacion` int(11) NOT NULL,
  `cant_noche` int(11) NOT NULL,
  `fecha_creada` datetime NOT NULL,
  `sessionn_id` varchar(255) DEFAULT NULL
) ENGINE=MyISAM DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `user`
--

CREATE TABLE `user` (
  `id` int(11) NOT NULL,
  `name` varchar(50) DEFAULT NULL,
  `lastname` varchar(50) DEFAULT NULL,
  `username` varchar(50) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `password` varchar(60) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `is_admin` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime DEFAULT NULL,
  `pago` int(11) NOT NULL DEFAULT '0',
  `reserva` int(11) NOT NULL DEFAULT '1',
  `recepcion` int(11) NOT NULL DEFAULT '1',
  `factura` int(11) NOT NULL DEFAULT '1',
  `credito` int(11) NOT NULL DEFAULT '1',
  `punto_venta` int(11) NOT NULL DEFAULT '1',
  `inventario` int(11) NOT NULL DEFAULT '1',
  `caja` int(11) NOT NULL DEFAULT '1',
  `egreso` int(11) NOT NULL DEFAULT '1',
  `configuracion` int(11) NOT NULL DEFAULT '1',
  `cliente` int(11) NOT NULL DEFAULT '1',
  `reporte` int(11) NOT NULL DEFAULT '1',
  `administracion` int(11) NOT NULL DEFAULT '1',
  `servicio` int(11) NOT NULL DEFAULT '1',
  `pago_personal` int(11) NOT NULL DEFAULT '1',
  `kiosko` int(11) NOT NULL DEFAULT '1',
  `cocina` int(11) NOT NULL DEFAULT '1',
  `lavadero` int(11) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `user`
--

INSERT INTO `user` (`id`, `name`, `lastname`, `username`, `email`, `password`, `image`, `is_active`, `is_admin`, `created_at`, `pago`, `reserva`, `recepcion`, `factura`, `credito`, `punto_venta`, `inventario`, `caja`, `egreso`, `configuracion`, `cliente`, `reporte`, `administracion`, `servicio`, `pago_personal`, `kiosko`, `cocina`, `lavadero`) VALUES
(2, 'Roberto Jesus', 'Vela Mori', 'roberto', 'roberto.vela.m@gmail.com', '505d1e66db53dacb856837237d2a76e9dd6bd76f', 'logo.png', 1, 1, '2020-02-24 22:09:34', 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1),
(8, 'maria fernanda', 'quispe machacca', 'mafer', 'mfquispemachacca@gmail.com', '84c3f981c7d0f5a081d2df830e59b41716e319b1', NULL, 1, 1, '2021-08-20 16:17:12', 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1),
(9, 'Joseph ', 'Escalante Huaman', 'Joseph', 'huaman949070321@gmail.com', '3a2929c1dff14a262dd755cfefeb7f24410f1a20', NULL, 1, 1, '2021-08-21 08:37:36', 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1),
(10, 'Danna Stephany ', 'Torres Macedo', 'Danna', 'torresmacedodanna@gmail.com', '5e10a4eeeaa0e977d19ee430e45f43ac84adfcb2', NULL, 1, 1, '2021-08-21 08:40:49', 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1),
(11, 'Zaida', 'Hilares Aguilar', 'zaida', 'zaidahilares@gmail.com', 'b4f6fa7e5596d01ccedd679afc969f5a51d94e12', NULL, 1, 1, '2021-08-21 08:45:42', 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1),
(12, 'RUTH KAREN', 'PARQUI PALOMINO ', 'RUTH', 'ruth.parqui10@gmail.com', '568f177c1bf2dab91555bceb99728f22f6e6de3b', NULL, 1, 1, '2021-10-01 09:43:59', 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1),
(13, 'JESSENIA B', 'RUIZ IZAGUIRRE', 'JESSE', 'jesberuiz@gmail.com', '07f00925f87eceaf7213e996abe8cc732fd2981d', NULL, 1, 1, '2021-12-08 09:12:58', 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `venta`
--

CREATE TABLE `venta` (
  `id` int(11) NOT NULL,
  `id_tipo_comprobante` int(11) DEFAULT NULL,
  `nro_comprobante` varchar(25) DEFAULT NULL,
  `id_proveedor` int(11) DEFAULT NULL,
  `id_tipo_pago` int(11) DEFAULT NULL,
  `tipo_operacion` int(11) NOT NULL DEFAULT '1',
  `total` double DEFAULT NULL,
  `id_usuario` int(11) DEFAULT NULL,
  `id_caja` int(11) DEFAULT NULL,
  `fecha_creada` datetime DEFAULT NULL,
  `nro_casillero` varchar(25) DEFAULT NULL,
  `nombre_cliente` varchar(65) DEFAULT NULL,
  `tipo` int(11) NOT NULL DEFAULT '1',
  `nro_credito` int(11) NOT NULL DEFAULT '0',
  `credito` int(11) NOT NULL DEFAULT '0',
  `efectivo` float NOT NULL DEFAULT '0',
  `tarjeta` float NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Volcado de datos para la tabla `venta`
--

INSERT INTO `venta` (`id`, `id_tipo_comprobante`, `nro_comprobante`, `id_proveedor`, `id_tipo_pago`, `tipo_operacion`, `total`, `id_usuario`, `id_caja`, `fecha_creada`, `nro_casillero`, `nombre_cliente`, `tipo`, `nro_credito`, `credito`, `efectivo`, `tarjeta`) VALUES
(27, 2, NULL, 721, 1, 1, 3.5, 2, 13, '2021-09-01 15:24:11', '0', '', 2, 0, 0, 0, 0),
(28, 1, NULL, 732, 1, 1, 15, 8, 13, '2021-09-03 13:51:18', '0', 'PERCY DIOMEDES CASTILLA CONDORI', 2, 0, 0, 0, 0),
(29, 1, NULL, 740, 1, 1, 40, 8, 13, '2021-09-06 09:34:46', '0', 'DANNA STEPHANY TORRES MACEDO', 2, 0, 0, 0, 0),
(30, 1, NULL, 744, 1, 1, 1, 8, 13, '2021-09-07 13:08:09', '0', 'GREGORIO NAVARRO CONDORI', 2, 0, 0, 0, 0),
(31, 1, NULL, 745, 1, 1, 1, 8, 13, '2021-09-07 13:19:03', '0', 'MADELEINE SUSANA LAZO ZEGARRA', 2, 0, 0, 0, 0),
(32, 1, NULL, 745, 1, 1, 1, 8, 13, '2021-09-08 08:41:56', '0', 'MADELEINE SUSANA LAZO ZEGARRA', 2, 0, 0, 0, 0),
(33, 1, NULL, 738, 1, 1, 4, 8, 13, '2021-09-08 08:51:09', '0', '', 2, 0, 0, 0, 0),
(34, 1, NULL, 737, 1, 1, 1, 8, 13, '2021-09-09 12:42:40', '0', 'JORGE ANTONIO MANRIQUE PURIZACA', 2, 0, 0, 0, 0),
(35, 1, NULL, 747, 1, 1, 20, 8, 13, '2021-09-09 15:01:27', '0', '', 2, 0, 0, 0, 0),
(36, 1, NULL, 740, 1, 1, 2, 8, 13, '2021-09-16 11:56:52', '0', '', 2, 0, 0, 0, 0),
(37, 1, NULL, 761, 1, 1, 30, 8, 13, '2021-09-16 12:04:27', '0', 'MERCEDES PARRAGA LUQUE', 2, 0, 0, 0, 0),
(38, 1, NULL, 762, 1, 1, 2, 8, 13, '2021-09-17 13:15:44', '0', 'JUAN RAMON ELEUTERIO FLOR ROJAS', 2, 0, 0, 0, 0),
(39, 1, NULL, 758, 1, 1, 6.5, 8, 13, '2021-09-23 13:12:07', '0', '', 2, 0, 0, 0, 0),
(40, 1, NULL, 757, 1, 1, 10, 8, 13, '2021-09-24 12:29:35', '0', '', 2, 0, 0, 0, 0),
(41, 3, NULL, 781, 1, 1, 1, 10, 14, '2021-09-27 22:26:22', '0', 'UNIDAD EJECUTORA 002 - FONDO INTANGIBLE SOLIDARIO DE SALUD - FISS', 2, 0, 0, 0, 0),
(42, 1, NULL, 714, 1, 1, 1, 8, 14, '2021-09-28 09:25:09', '0', '', 2, 0, 0, 0, 0),
(43, 1, NULL, 740, 1, 1, 11, 10, 15, '2022-01-03 06:59:09', '0', '', 2, 0, 0, 0, 0),
(44, 1, NULL, 803, 1, 1, 1, 9, 17, '2022-01-03 16:51:45', '0', 'FERNANDO SAMUDIO FRANCO', 2, 0, 0, 0, 0),
(45, 1, NULL, 740, 1, 1, 1, 10, 18, '2022-01-03 20:47:05', '0', '', 2, 0, 0, 0, 0),
(46, 1, NULL, 740, 1, 1, 2, 10, 25, '2022-01-07 00:51:11', '0', '', 2, 0, 0, 0, 0),
(47, 1, NULL, 740, 1, 1, 2, 10, 29, '2022-01-09 00:07:56', '0', '', 2, 0, 0, 0, 0),
(48, 1, NULL, 740, 1, 1, 3, 9, 31, '2022-01-09 17:29:26', '0', '', 2, 0, 0, 0, 0),
(49, 1, NULL, 740, 1, 1, 1, 10, 37, '2022-01-13 07:04:40', '0', '', 2, 0, 0, 0, 0),
(50, 1, NULL, 832, 1, 1, 14, 2, 39, '2022-01-14 14:49:28', '0', 'ROBERTO JESUS VELA MORI', 2, 0, 0, 0, 0),
(51, 3, NULL, 832, 1, 1, 3.5, 2, 42, '2022-03-07 12:20:34', '0', 'ROBERTO JESUS VELA MORI', 2, 0, 0, 0, 0),
(52, 1, NULL, 721, 1, 1, 3.5, 2, 42, '2022-03-21 16:39:52', '0', 'GERSON OMAR PEREIRA TORRES', 2, 0, 0, 0, 0),
(53, 3, NULL, 727, 1, 1, 7, 2, 42, '2022-03-21 16:46:20', '0', '', 2, 0, 0, 0, 0);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `caja`
--
ALTER TABLE `caja`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `categoria`
--
ALTER TABLE `categoria`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `categoria_p`
--
ALTER TABLE `categoria_p`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `cliente_proceso`
--
ALTER TABLE `cliente_proceso`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `comisionista`
--
ALTER TABLE `comisionista`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `configuracion`
--
ALTER TABLE `configuracion`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `contacto`
--
ALTER TABLE `contacto`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `esperado`
--
ALTER TABLE `esperado`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `facturas`
--
ALTER TABLE `facturas`
  ADD PRIMARY KEY (`id_fac`);

--
-- Indices de la tabla `factura_detalle`
--
ALTER TABLE `factura_detalle`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `fac_nota_credito`
--
ALTER TABLE `fac_nota_credito`
  ADD PRIMARY KEY (`id_nota_credito`),
  ADD KEY `id_cliente` (`id_cliente`),
  ADD KEY `id_serie` (`id_tipo_documento`),
  ADD KEY `id_venta` (`id_venta`);

--
-- Indices de la tabla `fac_nota_credito_detalle`
--
ALTER TABLE `fac_nota_credito_detalle`
  ADD PRIMARY KEY (`id_nota_credito_detalle`),
  ADD KEY `id_nota_credito` (`id_nota_credito`),
  ADD KEY `id_catalogo` (`id_local_producto`),
  ADD KEY `id_venta_detalle` (`id_venta_detalle`);

--
-- Indices de la tabla `fac_tipo_nota_credito`
--
ALTER TABLE `fac_tipo_nota_credito`
  ADD PRIMARY KEY (`id_tipo_nota_credito`);

--
-- Indices de la tabla `fac_tipo_nota_debito`
--
ALTER TABLE `fac_tipo_nota_debito`
  ADD PRIMARY KEY (`id_tipo_nota_debito`);

--
-- Indices de la tabla `gasto`
--
ALTER TABLE `gasto`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `habitacion`
--
ALTER TABLE `habitacion`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `historial_mantenimiento`
--
ALTER TABLE `historial_mantenimiento`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `inventario`
--
ALTER TABLE `inventario`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `inventary_bed`
--
ALTER TABLE `inventary_bed`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `nivel`
--
ALTER TABLE `nivel`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `pasajero`
--
ALTER TABLE `pasajero`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `persona`
--
ALTER TABLE `persona`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `proceso`
--
ALTER TABLE `proceso`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `proceso_pago`
--
ALTER TABLE `proceso_pago`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `proceso_pago_comision`
--
ALTER TABLE `proceso_pago_comision`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `proceso_pago_fac_adelanto`
--
ALTER TABLE `proceso_pago_fac_adelanto`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `proceso_pago_multifac`
--
ALTER TABLE `proceso_pago_multifac`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `proceso_sueldo`
--
ALTER TABLE `proceso_sueldo`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `proceso_venta`
--
ALTER TABLE `proceso_venta`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `producto`
--
ALTER TABLE `producto`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `reserva`
--
ALTER TABLE `reserva`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `reservaweb`
--
ALTER TABLE `reservaweb`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `series`
--
ALTER TABLE `series`
  ADD PRIMARY KEY (`id_serie`);

--
-- Indices de la tabla `sh_reserva`
--
ALTER TABLE `sh_reserva`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `sueldo`
--
ALTER TABLE `sueldo`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tarifa`
--
ALTER TABLE `tarifa`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tarifa_habitacion`
--
ALTER TABLE `tarifa_habitacion`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tipo_comprobante`
--
ALTER TABLE `tipo_comprobante`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tipo_documento`
--
ALTER TABLE `tipo_documento`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tipo_pago`
--
ALTER TABLE `tipo_pago`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tiraje`
--
ALTER TABLE `tiraje`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tmp`
--
ALTER TABLE `tmp`
  ADD PRIMARY KEY (`id_tmp`);

--
-- Indices de la tabla `tmpweb`
--
ALTER TABLE `tmpweb`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `venta`
--
ALTER TABLE `venta`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `caja`
--
ALTER TABLE `caja`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=43;

--
-- AUTO_INCREMENT de la tabla `categoria`
--
ALTER TABLE `categoria`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de la tabla `categoria_p`
--
ALTER TABLE `categoria_p`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `cliente_proceso`
--
ALTER TABLE `cliente_proceso`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=602;

--
-- AUTO_INCREMENT de la tabla `comisionista`
--
ALTER TABLE `comisionista`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `configuracion`
--
ALTER TABLE `configuracion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `contacto`
--
ALTER TABLE `contacto`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `esperado`
--
ALTER TABLE `esperado`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `facturas`
--
ALTER TABLE `facturas`
  MODIFY `id_fac` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=167;

--
-- AUTO_INCREMENT de la tabla `factura_detalle`
--
ALTER TABLE `factura_detalle`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=271;

--
-- AUTO_INCREMENT de la tabla `fac_nota_credito`
--
ALTER TABLE `fac_nota_credito`
  MODIFY `id_nota_credito` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `fac_nota_credito_detalle`
--
ALTER TABLE `fac_nota_credito_detalle`
  MODIFY `id_nota_credito_detalle` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `gasto`
--
ALTER TABLE `gasto`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=115;

--
-- AUTO_INCREMENT de la tabla `habitacion`
--
ALTER TABLE `habitacion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=93;

--
-- AUTO_INCREMENT de la tabla `historial_mantenimiento`
--
ALTER TABLE `historial_mantenimiento`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `inventario`
--
ALTER TABLE `inventario`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `inventary_bed`
--
ALTER TABLE `inventary_bed`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `nivel`
--
ALTER TABLE `nivel`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `pasajero`
--
ALTER TABLE `pasajero`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `persona`
--
ALTER TABLE `persona`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=838;

--
-- AUTO_INCREMENT de la tabla `proceso`
--
ALTER TABLE `proceso`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=642;

--
-- AUTO_INCREMENT de la tabla `proceso_pago`
--
ALTER TABLE `proceso_pago`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=380;

--
-- AUTO_INCREMENT de la tabla `proceso_pago_comision`
--
ALTER TABLE `proceso_pago_comision`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `proceso_pago_fac_adelanto`
--
ALTER TABLE `proceso_pago_fac_adelanto`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `proceso_pago_multifac`
--
ALTER TABLE `proceso_pago_multifac`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT de la tabla `proceso_sueldo`
--
ALTER TABLE `proceso_sueldo`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `proceso_venta`
--
ALTER TABLE `proceso_venta`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=58;

--
-- AUTO_INCREMENT de la tabla `producto`
--
ALTER TABLE `producto`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=127;

--
-- AUTO_INCREMENT de la tabla `reserva`
--
ALTER TABLE `reserva`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `reservaweb`
--
ALTER TABLE `reservaweb`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `series`
--
ALTER TABLE `series`
  MODIFY `id_serie` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `sh_reserva`
--
ALTER TABLE `sh_reserva`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `sueldo`
--
ALTER TABLE `sueldo`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `tarifa`
--
ALTER TABLE `tarifa`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `tarifa_habitacion`
--
ALTER TABLE `tarifa_habitacion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `tipo_comprobante`
--
ALTER TABLE `tipo_comprobante`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `tipo_documento`
--
ALTER TABLE `tipo_documento`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `tipo_pago`
--
ALTER TABLE `tipo_pago`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `tiraje`
--
ALTER TABLE `tiraje`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `tmp`
--
ALTER TABLE `tmp`
  MODIFY `id_tmp` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `tmpweb`
--
ALTER TABLE `tmpweb`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=70;

--
-- AUTO_INCREMENT de la tabla `user`
--
ALTER TABLE `user`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT de la tabla `venta`
--
ALTER TABLE `venta`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=54;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
