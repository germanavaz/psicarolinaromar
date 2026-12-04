// One-off: turns the WordPress uploads in _source-assets into clean source images for Astro.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
const S = '_source-assets/';
const D = 'src/assets/';
mkdirSync(D + 'photos', { recursive: true });

// Hero scene (PNG colormap) -> high quality JPEG source; Astro re-encodes to AVIF/WebP.
await sharp(S + 'ChatGPT-Image-23-de-jul.-de-2026-11_02_44.png').jpeg({ quality: 92 }).toFile(D + 'hero-arch.jpg');

// Portrait: crop the photo out of the decorative card composition.
await sharp(S + 'Untitled-design-1-1.jpg').extract({ left: 112, top: 70, width: 606, height: 655 }).jpeg({ quality: 92 }).toFile(D + 'carolina.jpg');

// Office photos: unify the phone-camera look (slightly warmer, softer contrast).
const office = {
  'sala.jpg': '14c8bf18-6bea-451c-a633-fd649e5779be_large.jpg',
  'consultorio.jpg': '1a91deb9-9839-4693-b522-5c6e17aced3c_large.jpg',
  'detalhe.jpg': '595f16d7-3953-40e2-9bab-4f7073e8466d_large.jpg',
  'placa.jpg': '78010328-f281-4a38-a41d-3df42f9995e0_large.jpg',
  'recepcao.jpg': '84236370-660d-4153-8270-4eb2fe928c70_large.jpg',
};
for (const [out, src] of Object.entries(office)) {
  await sharp(S + src)
    .modulate({ saturation: 0.86, brightness: 1.02 })
    .linear([0.95, 0.94, 0.91], [12, 9, 5]) // warmer, lifted blacks, softer contrast
    .jpeg({ quality: 90 })
    .toFile(D + 'photos/' + out);
}

// Brand marks used as CSS masks (so they can take any text colour).
await sharp(S + 'Logo_Carolina_Romar_02_Verde-1.png').trim().png().toFile('public/wordmark.png');
await sharp(S + 'Logo-01-Espacoo-Transformacao-Verde-e1784843529856.png').trim().png().toFile('public/espaco-transformacao.png');
await sharp(S + 'cropped-ICON--192x192.png').png().toFile('public/apple-touch-icon.png');
await sharp(S + 'cropped-ICON--32x32.png').png().toFile('public/favicon-32.png');
// Social preview
await sharp(S + 'ChatGPT-Image-23-de-jul.-de-2026-11_02_44.png').resize(1200, 630, { fit: 'cover', position: 'centre' }).jpeg({ quality: 85 }).toFile('public/og.jpg');
console.log('done');
