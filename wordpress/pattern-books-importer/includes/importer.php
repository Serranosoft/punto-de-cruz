<?php
defined('ABSPATH') || exit;

class PDCR_Weekly_Importer {
    const VERSION = '1.2.0';
    const BLOG = 'https://revistasgratisdemanualidades.blogspot.com';
    const CONFIG = 'pdcr_weekly_import_config';
    const STATE = 'pdcr_weekly_import_state';
    const QUOTA = 'pdcr_weekly_import_quota';
    const HISTORY = 'pdcr_weekly_import_history';
    const LOCK = 'pdcr_weekly_import_lock';
    const WEEKLY = 'pdcr_weekly_import_due';
    const STEP = 'pdcr_weekly_import_step';
    const MAX_PAGES = 25;

    public static function register() {
        add_action('init', array(__CLASS__, 'boot'), 30);
        add_action(self::WEEKLY, array(__CLASS__, 'weekly'));
        add_action(self::STEP, array(__CLASS__, 'tick'));
        add_action('rest_api_init', array(__CLASS__, 'routes'));
        add_filter('rest_post_dispatch', array(__CLASS__, 'catalog_dates'), 10, 3);
        add_action('admin_menu', array(__CLASS__, 'menu'));
        add_action('admin_post_pdcr_weekly_settings', array(__CLASS__, 'admin_settings'));
        add_action('admin_post_pdcr_weekly_run', array(__CLASS__, 'admin_run'));
    }

    public static function activate() {
        add_option(self::CONFIG, array('enabled' => false), '', false);
    }

    public static function deactivate() {
        update_option(self::CONFIG, array('enabled' => false), false);
        wp_clear_scheduled_hook(self::WEEKLY);
        wp_clear_scheduled_hook(self::STEP);
    }

    public static function next_thursday($now = null) {
        $now = $now ?: new DateTimeImmutable('now', new DateTimeZone('Europe/Madrid'));
        $now = $now->setTimezone(new DateTimeZone('Europe/Madrid'));
        $candidate = $now->setTime(10, 0, 0);
        if ((int) $now->format('N') !== 4 || $candidate <= $now) {
            $candidate = $candidate->modify('next thursday')->setTime(10, 0, 0);
        }
        return $candidate->getTimestamp();
    }

    public static function theme($timestamp = null) {
        $date = new DateTimeImmutable('@' . ($timestamp === null ? time() : $timestamp));
        $month = $date->setTimezone(new DateTimeZone('Europe/Madrid'))->format('m');
        return $month === '10' ? 'halloween' : ($month === '12' ? 'christmas' : 'all');
    }

    public static function week($timestamp = null) {
        return (new DateTimeImmutable('@' . ($timestamp === null ? time() : $timestamp)))
            ->setTimezone(new DateTimeZone('Europe/Madrid'))->format('o-\WW');
    }

    public static function identity($url) { return substr(hash('sha256', $url), 0, 16); }
    public static function volume_identity($base, $volume) { return $volume === 1 ? $base : $base . '-vol-' . $volume; }

    public static function boot() {
        if (!post_type_exists('pdcr_book') || !self::enabled()) return;
        if (!wp_next_scheduled(self::WEEKLY)) wp_schedule_single_event(self::next_thursday(), self::WEEKLY);
        $state = get_option(self::STATE, array());
        if (!empty($state['running']) && !wp_next_scheduled(self::STEP)) self::queue_step(5);
    }

    private static function enabled() { return !empty(get_option(self::CONFIG, array())['enabled']); }

    private static function queue_step($delay) {
        $existing = wp_next_scheduled(self::STEP);
        $target = time() + $delay;
        if ($existing && $existing <= $target) return;
        if ($existing) wp_unschedule_event($existing, self::STEP);
        wp_schedule_single_event($target, self::STEP);
    }

    private static function lock() {
        $value = array('token' => wp_generate_uuid4(), 'expires' => time() + 300);
        if (add_option(self::LOCK, $value, '', false)) return $value;
        $old = get_option(self::LOCK);
        if (!is_array($old) || $old['expires'] >= time()) return false;
        global $wpdb;
        $wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->options} WHERE option_name = %s AND option_value = %s", self::LOCK, maybe_serialize($old)));
        wp_cache_delete(self::LOCK, 'options');
        return add_option(self::LOCK, $value, '', false) ? $value : false;
    }

    private static function unlock($lock) {
        if (get_option(self::LOCK) === $lock) delete_option(self::LOCK);
    }

    public static function weekly() {
        if (!self::enabled()) return;
        wp_schedule_single_event(self::next_thursday(), self::WEEKLY);
        self::start();
    }

    public static function start() {
        if (!post_type_exists('pdcr_book')) return new WP_Error('missing_books_plugin', 'El plugin Libros de patrones debe estar activo.', array('status' => 409));
        if (!class_exists('DOMDocument') || !function_exists('gzcompress')) return new WP_Error('missing_runtime', 'El servidor necesita DOM y zlib.', array('status' => 409));
        $lock = self::lock();
        if (!$lock) return new WP_Error('busy', 'Ya hay una importación trabajando.', array('status' => 409));
        try {
            $state = get_option(self::STATE, array());
            if (!empty($state['running'])) return self::status();
            if (!empty($state['phase']) && $state['phase'] !== 'complete') {
                $state['running'] = true;
                $state['retries'] = 0;
                $state['error'] = '';
            } else {
                $quota = get_option(self::QUOTA, array());
                $remaining = max(0, 2 - count(isset($quota[self::week()]) ? $quota[self::week()] : array()));
                if (!$remaining) return new WP_Error('weekly_limit', 'Ya se han reservado o importado los dos libros de esta semana.', array('status' => 409));
                $theme = self::theme();
                $state = array('id' => wp_generate_uuid4(), 'started_at' => gmdate('c'), 'week' => self::week(),
                    'running' => true, 'phase' => 'discover', 'limit' => $remaining, 'theme' => $theme,
                    'query' => $theme === 'halloween' ? 'halloween' : ($theme === 'christmas' ? 'navidad' : 'punto de cruz'),
                    'search_url' => self::search_url($theme === 'halloween' ? 'halloween' : ($theme === 'christmas' ? 'navidad' : 'punto de cruz')),
                    'visited' => array(), 'candidates' => array(), 'book_index' => 0, 'current' => null,
                    'completed' => array(), 'retries' => 0, 'error' => '');
            }
            update_option(self::STATE, $state, false);
            self::queue_step(1);
            return self::status();
        } finally { self::unlock($lock); }
    }

    public static function tick() {
        $lock = self::lock();
        if (!$lock) { self::queue_step(30); return; }
        $state = get_option(self::STATE, array());
        try {
            if (empty($state['running']) || !self::enabled()) return;
            // A watchdog remains queued even if PHP is interrupted during a download.
            self::queue_step(60);
            $deadline = microtime(true) + 18;
            do {
                self::advance($state);
                $state['retries'] = 0;
                $state['error'] = '';
                $state['updated_at'] = gmdate('c');
                update_option(self::STATE, $state, false);
            } while (!empty($state['running']) && microtime(true) < $deadline);
            if (!empty($state['running'])) self::queue_step(5);
            else wp_clear_scheduled_hook(self::STEP);
        } catch (Throwable $error) {
            $state['error'] = sanitize_text_field($error->getMessage());
            $state['retries'] = isset($state['retries']) ? $state['retries'] + 1 : 1;
            if ($state['retries'] >= 4) $state['running'] = false;
            update_option(self::STATE, $state, false);
            if ($state['running']) self::queue_step(60 * $state['retries']);
            else wp_clear_scheduled_hook(self::STEP);
        } finally { self::unlock($lock); }
    }

    private static function search_url($query) {
        return self::BLOG . '/search?' . http_build_query(array('q' => $query, 'max-results' => 10));
    }

    private static function known_ids() {
        global $wpdb;
        $values = $wpdb->get_col("SELECT m.meta_value FROM {$wpdb->postmeta} m INNER JOIN {$wpdb->posts} p ON p.ID=m.post_id WHERE m.meta_key='pdcr_import_id' AND p.post_type='pdcr_book' AND p.post_status='publish'");
        $known = array();
        foreach ($values as $value) $known[preg_replace('/-vol-\d+$/', '', $value)] = true;
        return $known;
    }

    private static function html($url) {
        if (!self::is_blog_url($url)) throw new RuntimeException('URL de publicación fuera de la fuente permitida.');
        $response = wp_safe_remote_get($url, array('timeout' => 35, 'redirection' => 3, 'limit_response_size' => 3 * MB_IN_BYTES,
            'user-agent' => 'PatternBooksImporter/' . self::VERSION, 'headers' => array('Referer' => self::BLOG)));
        if (is_wp_error($response)) throw new RuntimeException($response->get_error_message());
        if (wp_remote_retrieve_response_code($response) !== 200) throw new RuntimeException('El blog no respondió correctamente.');
        return wp_remote_retrieve_body($response);
    }

    public static function is_blog_url($url) {
        return wp_parse_url($url, PHP_URL_SCHEME) === 'https' && wp_parse_url($url, PHP_URL_HOST) === 'revistasgratisdemanualidades.blogspot.com'
            && !wp_parse_url($url, PHP_URL_USER) && !wp_parse_url($url, PHP_URL_PASS);
    }

    private static function absolute($url, $base) { return WP_Http::make_absolute_url(html_entity_decode($url, ENT_QUOTES | ENT_HTML5, 'UTF-8'), $base); }

    private static function dom($html) {
        // Blogger templates contain JavaScript-generated img markup. libxml's HTML4
        // repair can treat it as article content unless raw-text blocks are removed first.
        $html = preg_replace('#<(script|style|noscript|ins)\b[^>]*>.*?</\1\s*>#is', '', $html);
        $previous = libxml_use_internal_errors(true);
        $dom = new DOMDocument();
        $dom->loadHTML('<?xml encoding="UTF-8">' . $html, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
        libxml_clear_errors();
        libxml_use_internal_errors($previous);
        return new DOMXPath($dom);
    }

    public static function parse_search($html, $base, $theme = 'all') {
        if (is_bool($theme)) $theme = $theme ? 'halloween' : 'all';
        $xpath = self::dom($html);
        $class = function($name) { return "contains(concat(' ',normalize-space(@class),' '),' $name ')"; };
        $posts = array();
        foreach ($xpath->query('//*[' . $class('post-title') . ']//a[@href]') as $anchor) {
            $container = $xpath->query('ancestor::*[' . $class('post') . '][1]', $anchor)->item(0);
            $labels = '';
            if ($container) foreach ($xpath->query('.//*[' . $class('post-labels') . ']', $container) as $label) $labels .= ' ' . $label->textContent;
            $title = trim(preg_replace('/\s+/u', ' ', $anchor->textContent));
            $text = strtolower(remove_accents($title . ' ' . $labels));
            if (!preg_match('/punto\s*(?:de\s*)?cruz/', $text)) continue;
            if ($theme === 'halloween' && !preg_match('/halloween|noche\s+de\s+brujas/', $text)) continue;
            if ($theme === 'christmas' && !preg_match('/navidad|naviden|nochebuena|santa\s+claus|papa\s+noel|christmas/', $text)) continue;
            $url = preg_replace('/[?#].*$/', '', self::absolute($anchor->getAttribute('href'), $base));
            if (self::is_blog_url($url)) $posts[$url] = array('title' => $title, 'source_url' => $url, 'import_id' => self::identity($url));
        }
        $older = $xpath->query('//a[' . $class('blog-pager-older-link') . '][@href]')->item(0);
        $next = $older ? self::absolute($older->getAttribute('href'), $base) : null;
        if ($next && !self::is_blog_url($next)) throw new RuntimeException('Paginación fuera del blog.');
        return array('posts' => array_values($posts), 'next' => $next);
    }

    public static function parse_images($html, $base) {
        $xpath = self::dom($html);
        $body = $xpath->query('//*[contains(concat(" ",normalize-space(@class)," ")," post-body ")]')->item(0);
        if (!$body) throw new RuntimeException('La publicación no contiene páginas.');
        $urls = array();
        foreach ($xpath->query('.//img', $body) as $image) {
            if ($xpath->query('ancestor::*[contains(concat(" ",normalize-space(@class)," ")," post-thumbb ") or contains(concat(" ",normalize-space(@class)," ")," post-header ") or contains(concat(" ",normalize-space(@class)," ")," post-footer ") or contains(concat(" ",normalize-space(@class)," ")," related-post-item ") or self::noscript or self::script or self::ins]', $image)->length) continue;
            $src = $image->getAttribute('data-src') ?: $image->getAttribute('src');
            $link = $xpath->query('ancestor::a[1]', $image)->item(0);
            $href = $link ? $link->getAttribute('href') : '';
            $original = preg_match('/\.(jpe?g|png)(?:[?#]|$)/i', $href) ? $href : $src;
            if (!$original) continue;
            $url = self::absolute($original, $base);
            $host = strtolower((string) wp_parse_url($url, PHP_URL_HOST));
            if (!preg_match('/(^|\.)(googleusercontent\.com|bp\.blogspot\.com)$/', $host)) throw new RuntimeException('Servidor de imágenes no compatible: ' . $host . ' (' . $base . ').');
            $url = preg_replace('#^http://#i', 'https://', $url);
            $url = preg_replace('#/(?:s\d+(?:-[\w-]+)?|w\d+-h\d+(?:-[\w-]+)?)/#', '/s0/', $url);
            $urls[] = $url;
        }
        if (!$urls || count($urls) > 400) throw new RuntimeException('Número de páginas no compatible (1–400).');
        return $urls;
    }

    private static function advance(&$state) {
        if ($state['phase'] === 'discover') {
            $url = $state['search_url'];
            if (in_array($url, $state['visited'], true)) throw new RuntimeException('La paginación del blog se repite.');
            $page = self::parse_search(self::html($url), $url, $state['query'] === 'halloween' ? 'halloween' : ($state['query'] === 'navidad' ? 'christmas' : 'all'));
            $state['visited'][] = $url;
            $known = self::known_ids();
            foreach ($page['posts'] as $post) {
                if (!isset($known[$post['import_id']]) && !isset($state['candidates'][$post['import_id']]) && count($state['candidates']) < $state['limit']) {
                    $state['candidates'][$post['import_id']] = $post;
                }
            }
            if (count($state['candidates']) >= $state['limit']) self::select_candidates($state);
            elseif ($page['next'] && count($state['visited']) < 100) $state['search_url'] = $page['next'];
            elseif (in_array($state['query'], array('halloween', 'navidad'), true)) {
                $state['query'] = 'punto de cruz';
                $state['search_url'] = self::search_url('punto de cruz');
                $state['visited'] = array();
            } else self::select_candidates($state);
            return;
        }
        if ($state['phase'] === 'fetch') {
            if ($state['book_index'] >= count($state['candidates'])) { self::complete($state); return; }
            $book = $state['candidates'][$state['book_index']];
            $book['urls'] = self::parse_images(self::html($book['source_url']), $book['source_url']);
            $book['images'] = array();
            $book['volumes'] = array();
            $book['publish_index'] = 0;
            $book['parent'] = self::book_post($book, 1);
            $state['current'] = $book;
            $state['phase'] = 'images';
            return;
        }
        if ($state['phase'] === 'images') {
            $book =& $state['current'];
            $index = count($book['images']);
            if ($index >= count($book['urls'])) { $state['phase'] = 'pdfs'; return; }
            $book['images'][] = self::image($book, $index);
            return;
        }
        if ($state['phase'] === 'pdfs') {
            $book =& $state['current'];
            $index = count($book['volumes']);
            if ($index >= ceil(count($book['images']) / self::MAX_PAGES)) { $state['phase'] = 'publish'; return; }
            $volume = $index + 1;
            $post_id = $volume === 1 ? $book['parent'] : self::book_post($book, $volume);
            $images = array_slice($book['images'], $index * self::MAX_PAGES, self::MAX_PAGES);
            $title = self::volume_title($book, $volume);
            $pdf = self::pdf($book, $volume, $post_id, $images, $title);
            $book['volumes'][] = array('id' => $post_id, 'import_id' => self::volume_identity($book['import_id'], $volume),
                'title' => $title, 'images' => $images, 'pdf_id' => $pdf, 'pdf_sha256' => hash_file('sha256', get_attached_file($pdf)));
            return;
        }
        if ($state['phase'] === 'publish') {
            $book =& $state['current'];
            $index = $book['publish_index'];
            if ($index >= count($book['volumes'])) {
                $state['completed'][] = array('title' => $book['title'], 'import_id' => $book['import_id'], 'volumes' => $book['volumes']);
                $state['book_index']++;
                $state['current'] = null;
                $state['phase'] = 'fetch';
                return;
            }
            $volume = $book['volumes'][$index];
            if (get_post_status($volume['id']) !== 'publish') {
                // A job resumed in a later week also consumes that week's allowance.
                $quota = get_option(self::QUOTA, array());
                $week = self::week();
                $reserved = isset($quota[$week]) ? $quota[$week] : array();
                if (!in_array($book['import_id'], $reserved, true)) {
                    if (count($reserved) >= 2) throw new RuntimeException('El límite de dos libros de esta semana ya está completo.');
                    $reserved[] = $book['import_id'];
                    $quota[$week] = $reserved;
                    update_option(self::QUOTA, array_slice($quota, -12, null, true), false);
                }
                $ids = array_column($volume['images'], 'id');
                foreach ($ids as $id) {
                    if (!wp_attachment_is_image($id) || !is_file(get_attached_file($id))) throw new RuntimeException('Una imagen preparada no está disponible.');
                }
                if (!is_file(get_attached_file($volume['pdf_id']))) throw new RuntimeException('El PDF preparado no está disponible.');
                update_post_meta($volume['id'], 'pdcr_import_id', $volume['import_id']);
                update_post_meta($volume['id'], 'pdcr_source_url', '');
                update_post_meta($volume['id'], 'pdcr_image_ids', $ids);
                update_post_meta($volume['id'], 'pdcr_pdf_id', $volume['pdf_id']);
                foreach ($ids as $id) wp_update_post(array('ID' => $id, 'post_parent' => $volume['id']));
                set_post_thumbnail($volume['id'], $book['images'][0]['id']);
                $result = wp_update_post(array('ID' => $volume['id'], 'post_title' => $volume['title'], 'post_status' => 'publish'), true);
                if (is_wp_error($result)) throw new RuntimeException($result->get_error_message());
            }
            $book['publish_index']++;
            return;
        }
        throw new RuntimeException('Fase de importación desconocida.');
    }

    private static function select_candidates(&$state) {
        $state['candidates'] = array_values($state['candidates']);
        $quota = get_option(self::QUOTA, array());
        $reserved = isset($quota[$state['week']]) ? $quota[$state['week']] : array();
        $quota[$state['week']] = array_values(array_unique(array_merge($reserved, array_column($state['candidates'], 'import_id'))));
        if (count($quota[$state['week']]) > 2) throw new RuntimeException('Se ha alcanzado el límite semanal de dos libros.');
        update_option(self::QUOTA, array_slice($quota, -12, null, true), false);
        $state['phase'] = 'fetch';
    }

    private static function volume_title($book, $volume) {
        return count($book['urls']) > self::MAX_PAGES ? $book['title'] . ' - Volumen ' . $volume : $book['title'];
    }

    private static function book_post($book, $volume) {
        $identity = self::volume_identity($book['import_id'], $volume);
        $existing = get_posts(array('post_type' => 'pdcr_book', 'post_status' => array('draft', 'publish', 'pending', 'private'),
            'numberposts' => 2, 'meta_key' => 'pdcr_import_id', 'meta_value' => $identity));
        if (count($existing) > 1) throw new RuntimeException('Identidad de libro duplicada en WordPress.');
        if ($existing) return $existing[0]->ID;
        global $wpdb;
        $order = 1 + (int) $wpdb->get_var("SELECT MAX(menu_order) FROM {$wpdb->posts} WHERE post_type='pdcr_book'");
        $id = wp_insert_post(array('post_type' => 'pdcr_book', 'post_status' => 'draft', 'post_title' => self::volume_title($book, $volume),
            'post_name' => 'libro-' . $identity, 'menu_order' => $order,
            'meta_input' => array('pdcr_import_id' => $identity, '_pdcr_import_source' => $book['source_url'])), true);
        if (is_wp_error($id)) throw new RuntimeException($id->get_error_message());
        return $id;
    }

    private static function existing_file($key) {
        $existing = get_posts(array('post_type' => 'attachment', 'post_status' => 'inherit', 'numberposts' => 2,
            'meta_key' => '_pdcr_import_file', 'meta_value' => $key));
        if (count($existing) > 1) throw new RuntimeException('Adjunto de importación duplicado.');
        if (!$existing) return 0;
        $path = get_attached_file($existing[0]->ID);
        if (!$path || !is_file($path)) throw new RuntimeException('Falta un adjunto previamente importado; revísalo antes de reanudar.');
        return $existing[0]->ID;
    }

    private static function media_includes() {
        require_once ABSPATH . 'wp-admin/includes/file.php';
        require_once ABSPATH . 'wp-admin/includes/media.php';
        require_once ABSPATH . 'wp-admin/includes/image.php';
    }

    private static function image($book, $index) {
        self::media_includes();
        $key = $book['import_id'] . ':page:' . ($index + 1);
        $id = self::existing_file($key);
        if (!$id) {
            $tmp = wp_tempnam('pdcr-page');
            if (!$tmp) throw new RuntimeException('No se puede crear un archivo temporal.');
            try {
                $response = wp_safe_remote_get($book['urls'][$index], array('timeout' => 35, 'redirection' => 3, 'stream' => true,
                    'filename' => $tmp, 'limit_response_size' => 40 * MB_IN_BYTES, 'headers' => array('Referer' => self::BLOG)));
                if (is_wp_error($response)) throw new RuntimeException($response->get_error_message());
                if (wp_remote_retrieve_response_code($response) !== 200) throw new RuntimeException('No se pudo descargar una página.');
                $size = wp_getimagesize($tmp);
                if (!$size || !in_array($size[2], array(IMAGETYPE_JPEG, IMAGETYPE_PNG), true)) throw new RuntimeException('La página no es una imagen JPEG o PNG válida.');
                $extension = $size[2] === IMAGETYPE_JPEG ? 'jpg' : 'png';
                add_filter('big_image_size_threshold', '__return_false');
                try {
                    $id = media_handle_sideload(array('name' => 'pb-' . $book['import_id'] . '-pagina-' . ($index + 1) . '.' . $extension,
                        'tmp_name' => $tmp), $book['parent'], $book['title'] . ' - página ' . ($index + 1),
                        array('meta_input' => array('_pdcr_import_file' => $key)));
                } finally { remove_filter('big_image_size_threshold', '__return_false'); }
                if (is_wp_error($id)) throw new RuntimeException($id->get_error_message());
                update_post_meta($id, '_wp_attachment_image_alt', $book['title'] . ', página ' . ($index + 1));
            } finally { if (is_file($tmp)) unlink($tmp); }
        }
        $file = wp_get_original_image_path($id);
        $size = wp_getimagesize($file);
        return array('id' => $id, 'width' => $size[0], 'height' => $size[1], 'sha256' => hash_file('sha256', $file));
    }

    public static function write_pdf($paths, $title, $target) {
        require_once __DIR__ . '/pdf.php';
        $pdf = new PDCR_Pattern_PDF('P', 'pt');
        $pdf->SetMargins(0, 0, 0);
        $pdf->SetAutoPageBreak(false);
        $pdf->SetTitle($title, true);
        $pdf->SetCreator('Libros de patrones - Importación semanal', true);
        foreach ($paths as $path) {
            $size = getimagesize($path);
            if (!$size || !in_array($size[2], array(IMAGETYPE_JPEG, IMAGETYPE_PNG), true)) throw new RuntimeException('Imagen no compatible con el PDF.');
            $pdf->AddPage($size[0] > $size[1] ? 'L' : 'P', array($size[0], $size[1]));
            $pdf->Image($path, 0, 0, $size[0], $size[1], $size[2] === IMAGETYPE_JPEG ? 'JPG' : 'PNG');
        }
        $pdf->Output('F', $target);
    }

    private static function pdf($book, $volume, $parent, $images, $title) {
        self::media_includes();
        $key = $book['import_id'] . ':pdf:' . $volume;
        $id = self::existing_file($key);
        if ($id) return $id;
        if (function_exists('wp_raise_memory_limit')) wp_raise_memory_limit('image');
        $tmp = wp_tempnam('pdcr-volume');
        try {
            self::write_pdf(array_map(function($image) { return wp_get_original_image_path($image['id']); }, $images), $title, $tmp);
            add_filter('fallback_intermediate_image_sizes', '__return_empty_array');
            try {
                $id = media_handle_sideload(array('name' => 'pb-' . self::volume_identity($book['import_id'], $volume) . '.pdf', 'tmp_name' => $tmp),
                    $parent, $title . ' - PDF', array('meta_input' => array('_pdcr_import_file' => $key)));
            } finally { remove_filter('fallback_intermediate_image_sizes', '__return_empty_array'); }
            if (is_wp_error($id)) throw new RuntimeException($id->get_error_message());
            return $id;
        } finally { if ($tmp && is_file($tmp)) unlink($tmp); }
    }

    private static function complete(&$state) {
        $state['running'] = false;
        $state['phase'] = 'complete';
        $state['finished_at'] = gmdate('c');
        $history = get_option(self::HISTORY, array());
        $history[] = array('id' => $state['id'], 'week' => $state['week'], 'started_at' => $state['started_at'],
            'finished_at' => $state['finished_at'], 'theme' => $state['theme'], 'books' => $state['completed']);
        update_option(self::HISTORY, array_slice($history, -52), false);
    }

    public static function status() {
        $state = get_option(self::STATE, array());
        $next = wp_next_scheduled(self::WEEKLY);
        $current = isset($state['current']) ? $state['current'] : null;
        $quota = get_option(self::QUOTA, array());
        return array('version' => self::VERSION, 'enabled' => self::enabled(), 'limit' => 2, 'timezone' => 'Europe/Madrid',
            'theme' => self::theme(), 'next_run' => $next ? gmdate('c', $next) : null,
            'next_run_local' => $next ? (new DateTimeImmutable('@' . $next))->setTimezone(new DateTimeZone('Europe/Madrid'))->format('c') : null,
            'next_step' => wp_next_scheduled(self::STEP), 'wp_cron_disabled' => defined('DISABLE_WP_CRON') && DISABLE_WP_CRON,
            'runtime' => array('php' => PHP_VERSION, 'dom' => class_exists('DOMDocument'), 'zlib' => function_exists('gzcompress')),
            'running' => !empty($state['running']), 'phase' => isset($state['phase']) ? $state['phase'] : 'idle',
            'run_id' => isset($state['id']) ? $state['id'] : null, 'week' => self::week(),
            'weekly_reserved' => count(isset($quota[self::week()]) ? $quota[self::week()] : array()),
            'selected_books' => isset($state['candidates']) ? count($state['candidates']) : 0,
            'selected_titles' => isset($state['candidates']) ? array_column($state['candidates'], 'title') : array(),
            'current_title' => $current ? $current['title'] : null,
            'downloaded_pages' => $current ? count($current['images']) : 0,
            'current_pages' => $current ? count($current['urls']) : 0,
            'error' => isset($state['error']) ? $state['error'] : '',
            'completed' => isset($state['completed']) ? $state['completed'] : array(),
            'history' => get_option(self::HISTORY, array()));
    }

    public static function configure($enabled) {
        update_option(self::CONFIG, array('enabled' => (bool) $enabled), false);
        if ($enabled) self::boot();
        else { wp_clear_scheduled_hook(self::WEEKLY); wp_clear_scheduled_hook(self::STEP); }
        return self::status();
    }

    public static function routes() {
        $permission = function() { return current_user_can('manage_options'); };
        register_rest_route('pattern-books-importer/v1', '/status', array('methods' => 'GET', 'permission_callback' => $permission,
            'callback' => function() { return rest_ensure_response(self::status()); }));
        register_rest_route('pattern-books-importer/v1', '/settings', array('methods' => 'POST', 'permission_callback' => $permission,
            'args' => array('enabled' => array('type' => 'boolean', 'required' => true)),
            'callback' => function($request) { return rest_ensure_response(self::configure($request['enabled'])); }));
        register_rest_route('pattern-books-importer/v1', '/run', array('methods' => 'POST', 'permission_callback' => $permission,
            'callback' => function() {
                if (!self::enabled()) return new WP_Error('disabled', 'Activa primero la programación del importador.', array('status' => 409));
                return self::start();
            }));
    }

    public static function catalog_dates($response, $server, $request) {
        if ($request->get_route() !== '/pattern-books/v1/books' || is_wp_error($response) || !method_exists($response, 'get_data')) return $response;
        $data = $response->get_data();
        if (!isset($data['books']) || !is_array($data['books'])) return $response;
        foreach ($data['books'] as &$book) {
            $published = get_post_time('c', true, (int) $book['id']);
            if ($published) $book['publishedAt'] = $published;
        }
        unset($book);
        $response->set_data($data);
        return $response;
    }

    public static function menu() {
        add_submenu_page('edit.php?post_type=pdcr_book', 'Importación semanal', 'Importación semanal', 'manage_options', 'pdcr-weekly-import', array(__CLASS__, 'admin_page'));
    }

    public static function admin_page() {
        if (!current_user_can('manage_options')) return;
        $status = self::status();
        echo '<div class="wrap"><h1>Importación semanal de libros</h1><p>Hasta dos libros nuevos por semana, los jueves a las 10:00 (Madrid). Halloween tiene prioridad durante octubre. Cada volumen conserva el desbloqueo por anuncio de la app.</p>';
        echo '<p>Próxima ejecución: <strong>' . esc_html($status['next_run_local'] ?: 'Desactivada') . '</strong></p>';
        echo '<p>Estado: ' . esc_html($status['phase']) . ($status['current_title'] ? ' · ' . esc_html($status['current_title']) . ' · ' . (int) $status['downloaded_pages'] . '/' . (int) $status['current_pages'] . ' páginas' : '') . '</p>';
        if ($status['error']) echo '<div class="notice notice-error"><p>' . esc_html($status['error']) . '</p></div>';
        echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '"><input type="hidden" name="action" value="pdcr_weekly_settings">';
        wp_nonce_field('pdcr_weekly_settings');
        echo '<label><input type="checkbox" name="enabled" value="1" ' . checked($status['enabled'], true, false) . '> Activar importación semanal</label>';
        submit_button('Guardar programación');
        echo '</form><form method="post" action="' . esc_url(admin_url('admin-post.php')) . '"><input type="hidden" name="action" value="pdcr_weekly_run">';
        wp_nonce_field('pdcr_weekly_run');
        submit_button('Comprobar e importar ahora', 'secondary');
        echo '</form><p>La importación funciona en el servidor con WP-Cron. Si no hay visitas, puede comenzar más tarde; no necesita que tu ordenador esté encendido. El límite semanal también se aplica al botón manual.</p></div>';
    }

    public static function admin_settings() {
        if (!current_user_can('manage_options')) wp_die('Sin permisos.');
        check_admin_referer('pdcr_weekly_settings');
        self::configure(!empty($_POST['enabled']));
        wp_safe_redirect(admin_url('edit.php?post_type=pdcr_book&page=pdcr-weekly-import'));
        exit;
    }

    public static function admin_run() {
        if (!current_user_can('manage_options')) wp_die('Sin permisos.');
        check_admin_referer('pdcr_weekly_run');
        if (self::enabled()) self::start();
        wp_safe_redirect(admin_url('edit.php?post_type=pdcr_book&page=pdcr-weekly-import'));
        exit;
    }
}
