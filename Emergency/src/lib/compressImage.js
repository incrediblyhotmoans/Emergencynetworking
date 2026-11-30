// Turns user-picked images into small JPEG data URLs (base64) that can be
// stored directly in the Realtime Database.

const MAX_INPUT_BYTES = 15 * 1024 * 1024
const QUALITIES = [0.85, 0.7, 0.55, 0.4]

// Keep these in sync with the length limits in the database rules.
export const MAX_AVATAR_CHARS = 100_000
export const MAX_PHOTO_CHARS = 150_000

function draw(bitmap, maxSide, square) {
  let sx = 0
  let sy = 0
  let sw = bitmap.width
  let sh = bitmap.height
  let dw
  let dh

  if (square) {
    // Center-crop to a square.
    const side = Math.min(sw, sh)
    sx = (sw - side) / 2
    sy = (sh - side) / 2
    sw = side
    sh = side
    dw = maxSide
    dh = maxSide
  } else {
    // Keep the aspect ratio, never upscale.
    const scale = Math.min(1, maxSide / Math.max(sw, sh))
    dw = Math.round(sw * scale)
    dh = Math.round(sh * scale)
  }

  const canvas = document.createElement('canvas')
  canvas.width = dw
  canvas.height = dh
  const ctx = canvas.getContext('2d')

  // JPEG has no transparency, so paint white underneath.
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, dw, dh)
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, dw, dh)
  return canvas
}

async function encode(file, { maxSide, square, maxChars }) {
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

  try {
    let side = maxSide
    // Lower the quality first; if that is not enough, shrink the image and retry.
    for (let attempt = 0; attempt < 3; attempt++) {
      const canvas = draw(bitmap, side, square)
      for (const quality of QUALITIES) {
        const url = canvas.toDataURL('image/jpeg', quality)
        if (url.length <= maxChars) return url
      }
      side = Math.round(side * 0.75)
    }
  } finally {
    bitmap.close()
  }

  throw new Error('Could not shrink that image enough. Try a different one.')
}

// 256x256 square, for avatars.
export const compressImage = (file) =>
  encode(file, { maxSide: 256, square: true, maxChars: MAX_AVATAR_CHARS })

// Up to 1024px on the longest side, for problem photos.
export const compressPhoto = (file) =>
  encode(file, { maxSide: 1024, square: false, maxChars: MAX_PHOTO_CHARS })