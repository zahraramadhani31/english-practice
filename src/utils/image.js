// Mengubah foto pilihan pengguna menjadi gambar persegi kecil, langsung di browser.
// Foto aslinya tidak dikirim ke mana pun. Data tersembunyi di dalamnya, seperti lokasi, ikut hilang.
import { AVATAR_MAX_LENGTH } from '../data/constants.js';

const SIZE = 192;

// Bagian persegi yang diambil. Foto tegak diambil agak ke atas, karena wajah biasanya di sana.
export function getCrop(width, height) {
  const side = Math.min(width, height);
  return { x: (width - side) / 2, y: (height - side) * 0.3, side };
}

export async function makeAvatar(file) {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const { x, y, side } = getCrop(image.width, image.height);
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff'; // JPEG tidak punya latar transparan
  context.fillRect(0, 0, SIZE, SIZE);
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, x, y, side, side, 0, 0, SIZE, SIZE);
  image.close();
  const result = canvas.toDataURL('image/jpeg', 0.82);
  if (result.length > AVATAR_MAX_LENGTH) throw new Error('Foto terlalu besar.');
  return result;
}
