<?php
// Isolated WordPress doubles exercise the real queue, PDF builder and quota.
$work = realpath($argv[1]);
if (!$work) throw new RuntimeException('Missing fixture directory');
define('ABSPATH', $work . '/wp/');
define('MB_IN_BYTES', 1048576);
foreach (array('file', 'media', 'image') as $name) {
    if (!is_dir(ABSPATH . 'wp-admin/includes')) mkdir(ABSPATH . 'wp-admin/includes', 0777, true);
    file_put_contents(ABSPATH . 'wp-admin/includes/' . $name . '.php', '<?php');
}
require_once dirname(__DIR__) . '/wordpress/pattern-books-importer/includes/importer.php';
$fixture = json_decode(file_get_contents($work . '/fixtures.json'), true);
$options = array(); $events = array(); $posts = array(); $next_id = 10; $fail_image = true;
class WP_Error {
    private $message;
    function __construct($code, $message, $data = null) { $this->message = $message; }
    function get_error_message() { return $this->message; }
}
class WP_Http {
    static function make_absolute_url($url, $base) {
        if (preg_match('#^https?://#', $url)) return $url;
        return 'https://revistasgratisdemanualidades.blogspot.com' . ($url[0] === '/' ? $url : '/' . $url);
    }
}
class TestDB {
    public $options = 'options'; public $posts = 'posts'; public $postmeta = 'postmeta';
    function get_col($query) {
        return array_values(array_map(function($p) { return $p['meta']['pdcr_import_id']; }, array_filter($GLOBALS['posts'], function($p) { return $p['post_type'] === 'pdcr_book' && $p['post_status'] === 'publish'; })));
    }
    function get_var($query) { return max(array_merge(array(0), array_column($GLOBALS['posts'], 'menu_order'))); }
}
$wpdb = new TestDB();
function add_action() {}
function get_option($key, $default = false) { return isset($GLOBALS['options'][$key]) ? $GLOBALS['options'][$key] : $default; }
function add_option($key, $value) { if (array_key_exists($key, $GLOBALS['options'])) return false; $GLOBALS['options'][$key] = $value; return true; }
function update_option($key, $value) { $GLOBALS['options'][$key] = $value; }
function delete_option($key) { unset($GLOBALS['options'][$key]); }
function post_type_exists($type) { return $type === 'pdcr_book'; }
function wp_generate_uuid4() { return bin2hex(random_bytes(16)); }
function wp_next_scheduled($hook) { return isset($GLOBALS['events'][$hook]) ? $GLOBALS['events'][$hook] : false; }
function wp_schedule_single_event($time, $hook) { $GLOBALS['events'][$hook] = $time; }
function wp_unschedule_event($time, $hook) { unset($GLOBALS['events'][$hook]); }
function wp_clear_scheduled_hook($hook) { unset($GLOBALS['events'][$hook]); }
function is_wp_error($value) { return $value instanceof WP_Error; }
function wp_parse_url($url, $component = -1) { return parse_url($url, $component); }
function remove_accents($text) { return $text; }
function sanitize_text_field($text) { return strip_tags($text); }
function get_posts($args) {
    return array_values(array_map(function($p) { return (object) array('ID' => $p['ID']); }, array_filter($GLOBALS['posts'], function($p) use ($args) {
        return $p['post_type'] === $args['post_type'] && in_array($p['post_status'], (array) $args['post_status']) &&
            isset($p['meta'][$args['meta_key']]) && $p['meta'][$args['meta_key']] === $args['meta_value'];
    })));
}
function wp_insert_post($data) {
    $id = $GLOBALS['next_id']++;
    $GLOBALS['posts'][$id] = array_merge(array('menu_order' => 0, 'meta' => array()), $data, array('ID' => $id));
    $GLOBALS['posts'][$id]['meta'] = isset($data['meta_input']) ? $data['meta_input'] : array();
    return $id;
}
function wp_update_post($data) { $GLOBALS['posts'][$data['ID']] = array_merge($GLOBALS['posts'][$data['ID']], $data); return $data['ID']; }
function get_post_status($id) { return $GLOBALS['posts'][$id]['post_status']; }
function update_post_meta($id, $key, $value) { $GLOBALS['posts'][$id]['meta'][$key] = $value; }
function set_post_thumbnail($id, $cover) { $GLOBALS['posts'][$id]['cover'] = $cover; }
function get_attached_file($id) { return $GLOBALS['posts'][$id]['file']; }
function wp_get_original_image_path($id) { return get_attached_file($id); }
function wp_attachment_is_image($id) { return substr($GLOBALS['posts'][$id]['mime'], 0, 6) === 'image/'; }
function wp_getimagesize($file) { return getimagesize($file); }
function get_post_time($format, $gmt, $id) { return '2026-10-15T10:00:00+00:00'; }
function wp_tempnam($name) { return tempnam($GLOBALS['work'], $name); }
function add_filter() {}
function remove_filter() {}
function wp_raise_memory_limit() {}
function media_handle_sideload($file, $parent, $title, $data) {
    $id = wp_insert_post(array_merge($data, array('post_type' => 'attachment', 'post_status' => 'inherit', 'post_title' => $title, 'post_parent' => $parent)));
    $target = $GLOBALS['work'] . '/' . $file['name'];
    copy($file['tmp_name'], $target);
    $GLOBALS['posts'][$id]['file'] = $target;
    $GLOBALS['posts'][$id]['mime'] = substr($target, -4) === '.pdf' ? 'application/pdf' : (substr($target, -4) === '.jpg' ? 'image/jpeg' : 'image/png');
    return $id;
}
function wp_safe_remote_get($url, $args) {
    if (!empty($args['stream'])) {
        if ($GLOBALS['fail_image']) { $GLOBALS['fail_image'] = false; return new WP_Error('download', 'Simulated interrupted image download'); }
        copy($GLOBALS['fixture']['images'][$url], $args['filename']);
        return array('code' => 200, 'body' => '');
    }
    if (strpos($url, '/search?') !== false) {
        parse_str(parse_url($url, PHP_URL_QUERY), $query);
        return array('code' => 200, 'body' => $query['q'] === 'halloween' ? $GLOBALS['fixture']['halloween_html'] : $GLOBALS['fixture']['search_html']);
    }
    return array('code' => 200, 'body' => $GLOBALS['fixture']['posts'][$url]);
}
function wp_remote_retrieve_response_code($response) { return $response['code']; }
function wp_remote_retrieve_body($response) { return $response['body']; }
function check($condition, $message) { if (!$condition) throw new RuntimeException($message); }

check(PDCR_Weekly_Importer::theme(strtotime('2026-09-30T22:30:00Z')) === 'halloween', 'October Madrid boundary');
check(PDCR_Weekly_Importer::theme(strtotime('2026-10-31T23:30:00Z')) === 'all', 'November Madrid boundary');
check(PDCR_Weekly_Importer::theme(strtotime('2026-11-30T23:30:00Z')) === 'christmas', 'December Madrid boundary');
check(PDCR_Weekly_Importer::theme(strtotime('2026-12-31T23:30:00Z')) === 'all', 'January Madrid boundary');
$christmasHtml = '<div class="post"><h3 class="post-title"><a href="/christmas.html">Punto de Cruz Navidad</a></h3></div>'
    . '<div class="post"><h3 class="post-title"><a href="/foam.html">Navidad en foami</a></h3></div>'
    . '<div class="post"><h3 class="post-title"><a href="/flowers.html">Punto de Cruz Flores</a></h3></div>';
check(count(PDCR_Weekly_Importer::parse_search($christmasHtml, PDCR_Weekly_Importer::BLOG, 'christmas')['posts']) === 1, 'Christmas search excludes other crafts and themes');
check(PDCR_Weekly_Importer::next_thursday(new DateTimeImmutable('2026-10-22T10:01:00+02:00')) === strtotime('2026-10-29T09:00:00Z'), 'Weekly time must follow Madrid DST');
check(PDCR_Weekly_Importer::next_thursday(new DateTimeImmutable('2026-10-22T09:59:00+02:00')) === strtotime('2026-10-22T08:00:00Z'), 'Thursday before target');
check(!PDCR_Weekly_Importer::is_blog_url('https://user@revistasgratisdemanualidades.blogspot.com/a'), 'URL credentials');
check(!PDCR_Weekly_Importer::is_blog_url('https://127.0.0.1/'), 'External source');
check(count(PDCR_Weekly_Importer::parse_images($fixture['posts'][array_keys($fixture['posts'])[0]], PDCR_Weekly_Importer::BLOG)) === 26, 'Parse order/exclude template and empty image');
$old = wp_insert_post(array('post_type' => 'pdcr_book', 'post_status' => 'publish', 'post_title' => 'Existing book', 'menu_order' => 5,
    'meta_input' => array('pdcr_import_id' => PDCR_Weekly_Importer::identity(PDCR_Weekly_Importer::BLOG . '/old.html'))));
$before = $posts[$old];
PDCR_Weekly_Importer::activate();
PDCR_Weekly_Importer::configure(true);
check(!empty($events[PDCR_Weekly_Importer::WEEKLY]), 'Weekly event not scheduled');
PDCR_Weekly_Importer::start();
PDCR_Weekly_Importer::tick(); // Stop at the simulated download failure.
$pending = get_option(PDCR_Weekly_Importer::STATE);
check($pending['phase'] === 'images' && $pending['error'], 'Interrupted download was not retained');
// Simulate resuming a batch which was reserved in an earlier week.
$quota = get_option(PDCR_Weekly_Importer::QUOTA);
$quota['2025-W01'] = $quota[PDCR_Weekly_Importer::week()];
unset($quota[PDCR_Weekly_Importer::week()]);
update_option(PDCR_Weekly_Importer::QUOTA, $quota);
for ($ticks = 0; $ticks < 10 && PDCR_Weekly_Importer::status()['phase'] !== 'complete'; $ticks++) PDCR_Weekly_Importer::tick();
$status = PDCR_Weekly_Importer::status();
class TestCatalogResponse {
    private $data;
    function __construct($data) { $this->data = $data; }
    function get_data() { return $this->data; }
    function set_data($data) { $this->data = $data; }
}
class TestCatalogRequest { function get_route() { return '/pattern-books/v1/books'; } }
$response = new TestCatalogResponse(array('books' => array(array('id' => (string) $old, 'title' => 'Existing book'))));
PDCR_Weekly_Importer::catalog_dates($response, null, new TestCatalogRequest());
check($response->get_data()['books'][0] === array('id' => (string) $old, 'title' => 'Existing book', 'publishedAt' => '2026-10-15T10:00:00+00:00'), 'Catalog dates changed existing fields');
check($status['phase'] === 'complete', 'Queue failed: ' . $status['error']);
check($posts[$old] === $before, 'Existing book changed');
check(count($status['completed']) === 2, 'Source limit');
check(count($status['completed'][0]['volumes']) === 2, '26-page book must split into 25 + 1');
check(count($status['completed'][1]['volumes']) === 1, 'Small book must stay complete');
$volumes = array_merge($status['completed'][0]['volumes'], $status['completed'][1]['volumes']);
check(array_map(function($v) { return count($v['images']); }, $volumes) === array(25, 1, 2), 'Volume page counts');
check($posts[$volumes[0]['id']]['cover'] === $posts[$volumes[1]['id']]['cover'], 'Series cover');
$count = count($posts);
check(is_wp_error(PDCR_Weekly_Importer::start()), 'Manual run bypassed weekly quota');
PDCR_Weekly_Importer::weekly();
check(count($posts) === $count, 'Weekly duplicate run created posts');
check($status['weekly_reserved'] === 2, 'Weekly quota not reserved');
check(count($status['history']) === 1, 'Run history duplicated');
file_put_contents($work . '/result.json', json_encode(array('volumes' => $volumes, 'posts' => $posts, 'status' => $status), JSON_PRETTY_PRINT));
PDCR_Weekly_Importer::configure(false);
check(!wp_next_scheduled(PDCR_Weekly_Importer::WEEKLY) && !wp_next_scheduled(PDCR_Weekly_Importer::STEP), 'Disable left scheduled events');
echo "PASS: Madrid/DST, Halloween fallback, safe sources, interrupted download recovery, 2-book quota, volumes/covers, idempotency, untouched previous book and schedule lifecycle.\n";
