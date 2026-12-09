<?php
/**
 * Plugin Name: Libros de patrones - Importación semanal
 * Description: Importa dos libros por semana en el servidor, con prioridad de Halloween en octubre y Navidad en diciembre.
 * Version: 1.2.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * License: GPL-2.0-or-later
 */
defined('ABSPATH') || exit;
require_once __DIR__ . '/includes/importer.php';
PDCR_Weekly_Importer::register();
register_activation_hook(__FILE__, array('PDCR_Weekly_Importer', 'activate'));
register_deactivation_hook(__FILE__, array('PDCR_Weekly_Importer', 'deactivate'));
