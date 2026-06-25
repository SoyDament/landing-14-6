import sharp from 'sharp';
import path from 'path';

const images = [
  'cat-stickers.webp',
  'cat-polaroids.webp',
  'cat-cuadernos.webp',
  'cat-devocionarios.webp',
  'hero-bg.webp'
];

const imgDir = './public/assets/img';

images.forEach(img => {
  const filePath = path.join(imgDir, img);
  const ext = path.extname(img);
  const name = path.basename(img, ext);

  // 400w — calidad 75 para máxima compresión en móviles
  sharp(filePath)
    .resize(400)
    .webp({ quality: 75 })
    .toFile(path.join(imgDir, `${name}-400w${ext}`))
    .then(() => console.log(`Generated ${name}-400w${ext}`))
    .catch(err => console.error(`Error on 400w ${img}:`, err));

  // 800w — calidad 78 (balance entre nitidez y peso)
  sharp(filePath)
    .resize(800)
    .webp({ quality: 78 })
    .toFile(path.join(imgDir, `${name}-800w${ext}`))
    .then(() => console.log(`Generated ${name}-800w${ext}`))
    .catch(err => console.error(`Error on 800w ${img}:`, err));
});
