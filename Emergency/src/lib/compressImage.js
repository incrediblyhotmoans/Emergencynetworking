// Turns a user-picked image into a small square JPEG data URL (base64),
// so it can be stored directly in the Realtime Database.

const SIZE = 256
const MAX_INPUT_BYTES = 15 * 1024 * 1024
const QUALITIES = [0.85, 0.7, 0.55, 0.4]

// Keep in sync with the avatar length limit in the database rules.
export const MAX_AVATAR_CHARS = 100_000

export async function compressImage(file) {
  if (!file.type.startsWith('image/')) {
    throw new Error('Choose an image file.')
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('That image is too large. Choose one under 15 MB.')
  }

  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('Could not read that image. Try a JPEG or PNG.')
  }

  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d')

  // JPEG has no transparency, so paint white underneath.
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, SIZE, SIZE)

  // Center-crop to a square, then scale down.
  const side = Math.min(bitmap.width, bitmap.height)
  const sx = (bitmap.width - side) / 2
  const sy = (bitmap.height - side) / 2
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, SIZE, SIZE)
  bitmap.close()

  for (const quality of QUALITIES) {
    const url = canvas.toDataURL('image/jpeg', quality)
    if (url.length <= MAX_AVATAR_CHARS) return url
  }
  throw new Error('Could not shrink that image enough. Try a different one.')
}