// Runs in a local WebView: the image is reduced before it reaches this page.
export function palettePhotoHtml(base64, count) {
    const data = String(base64 || '').replace(/[^a-zA-Z0-9+/=]/g, '');
    const size = Math.max(3, Math.min(8, Math.round(count)));
    return `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><script>
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 80;
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0, 80, 80);
        const pixels = context.getImageData(0, 0, 80, 80).data;
        const samples = [];
        for (let i = 0; i < pixels.length; i += 16) {
          if (pixels[i + 3] < 128) continue;
          samples.push([pixels[i], pixels[i + 1], pixels[i + 2]]);
        }
        if (!samples.length) throw Error('Empty image');
        const centers = Array.from({length: ${size}}, (_, index) => samples[Math.floor(index * (samples.length - 1) / ${size})].slice());
        const buckets = Array.from({length: ${size}}, () => []);
        for (let iteration = 0; iteration < 12; iteration++) {
          buckets.forEach(bucket => bucket.length = 0);
          for (const pixel of samples) {
            let closest = 0, best = Infinity;
            centers.forEach((center, index) => {
              const distance = center.reduce((sum, channel, c) => sum + (channel - pixel[c]) ** 2, 0);
              if (distance < best) { best = distance; closest = index; }
            });
            buckets[closest].push(pixel);
          }
          buckets.forEach((bucket, index) => {
            if (bucket.length) centers[index] = [0, 1, 2].map(c => Math.round(bucket.reduce((sum, pixel) => sum + pixel[c], 0) / bucket.length));
          });
        }
        const hex = center => '#' + center.map(value => value.toString(16).padStart(2, '0')).join('');
        window.ReactNativeWebView.postMessage(JSON.stringify({colors: centers
          .map((center, index) => ({color: hex(center), weight: buckets[index].length}))
          .sort((a, b) => b.weight - a.weight).map(item => item.color)}));
      } catch (error) { window.ReactNativeWebView.postMessage(JSON.stringify({error: String(error)})); }
    };
    image.onerror = () => window.ReactNativeWebView.postMessage(JSON.stringify({error: 'Image load failed'}));
    image.src = 'data:image/jpeg;base64,${data}';
    </script></body></html>`;
}
