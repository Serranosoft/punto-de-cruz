<?php
defined('ABSPATH') || exit;
require_once dirname(__DIR__) . '/vendor/fpdf.php';

class PDCR_Pattern_PDF extends \PDCR_Importer_Vendor\FPDF {
    // FPDF handles RGBA PNGs, but indexed PNGs need expansion to preserve partial alpha.
    protected function _parsepng($file) {
        $bytes = file_get_contents($file);
        $expanded = self::expand_indexed_alpha($bytes);
        if ($expanded === $bytes) return parent::_parsepng($file);
        $temporary = tmpfile();
        if (!$temporary) throw new RuntimeException('No se puede preparar la transparencia del PNG.');
        try {
            fwrite($temporary, $expanded);
            return parent::_parsepng(stream_get_meta_data($temporary)['uri']);
        } finally { fclose($temporary); }
    }

    private static function chunk($type, $data) {
        return pack('N', strlen($data)) . $type . $data . pack('N', crc32($type . $data));
    }

    public static function expand_indexed_alpha($bytes) {
        if (strlen($bytes) < 33 || ord($bytes[25]) !== 3) return $bytes;
        $header = unpack('Nwidth/Nheight/Cbits/Ccolor/Ccompression/Cfilter/Cinterlace', substr($bytes, 16, 13));
        $palette = ''; $alpha = ''; $compressed = '';
        for ($offset = 8; $offset + 12 <= strlen($bytes);) {
            $length = unpack('N', substr($bytes, $offset, 4))[1];
            if ($length > strlen($bytes) - $offset - 12) throw new RuntimeException('PNG incompleto.');
            $type = substr($bytes, $offset + 4, 4);
            $data = substr($bytes, $offset + 8, $length);
            if ($type === 'PLTE') $palette = $data;
            if ($type === 'tRNS') $alpha = $data;
            if ($type === 'IDAT') $compressed .= $data;
            $offset += $length + 12;
        }
        $partial = false;
        for ($i = 0; $i < strlen($alpha); $i++) if (ord($alpha[$i]) !== 0 && ord($alpha[$i]) !== 255) $partial = true;
        if (!$partial) return $bytes;
        if ($header['interlace'] || !in_array($header['bits'], array(1, 2, 4, 8), true)) throw new RuntimeException('Formato PNG indexado no compatible.');
        $stride = (int) ceil($header['width'] * $header['bits'] / 8);
        $raw = gzuncompress($compressed, ($stride + 1) * $header['height']);
        if ($raw === false || strlen($raw) !== ($stride + 1) * $header['height']) throw new RuntimeException('Datos PNG incompletos.');
        $previous = array_fill(0, $stride, 0); $rgba = ''; $position = 0;
        for ($y = 0; $y < $header['height']; $y++) {
            $filter = ord($raw[$position++]); $row = array();
            for ($x = 0; $x < $stride; $x++) {
                $left = $x ? $row[$x - 1] : 0;
                $up = $previous[$x]; $upper_left = $x ? $previous[$x - 1] : 0;
                if ($filter === 0) $predictor = 0;
                elseif ($filter === 1) $predictor = $left;
                elseif ($filter === 2) $predictor = $up;
                elseif ($filter === 3) $predictor = (int) floor(($left + $up) / 2);
                elseif ($filter === 4) {
                    $p = $left + $up - $upper_left;
                    $a = abs($p - $left); $b = abs($p - $up); $c = abs($p - $upper_left);
                    $predictor = $a <= $b && $a <= $c ? $left : ($b <= $c ? $up : $upper_left);
                } else throw new RuntimeException('Filtro PNG desconocido.');
                $row[$x] = (ord($raw[$position++]) + $predictor) & 255;
            }
            $rgba .= "\0";
            for ($x = 0; $x < $header['width']; $x++) {
                $bit = $x * $header['bits'];
                $index = ($row[(int) floor($bit / 8)] >> (8 - $header['bits'] - ($bit % 8))) & ((1 << $header['bits']) - 1);
                if ($index * 3 + 2 >= strlen($palette)) throw new RuntimeException('Paleta PNG inválida.');
                $rgba .= substr($palette, $index * 3, 3) . ($index < strlen($alpha) ? $alpha[$index] : "\xff");
            }
            $previous = $row;
        }
        return "\x89PNG\r\n\x1a\n" . self::chunk('IHDR', pack('NNCCCCC', $header['width'], $header['height'], 8, 6, 0, 0, 0))
            . self::chunk('IDAT', gzcompress($rgba)) . self::chunk('IEND', '');
    }
}
