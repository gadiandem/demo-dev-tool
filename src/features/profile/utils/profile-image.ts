export const MAX_PROFILE_IMAGE_BYTES = 2 * 1024 * 1024
export const ACCEPTED_PROFILE_IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
]

const acceptedTypes = new Set(ACCEPTED_PROFILE_IMAGE_TYPES)
const MAX_UPLOAD_SIDE = 4096
const MAX_REMOTE_SIDE = 8192
const AVATAR_SIDE = 512

function loadImage(source: string, timeoutMs = 15_000) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    let settled = false
    const settle = (callback: () => void) => {
      if (settled) return
      settled = true
      window.clearTimeout(timeoutId)
      callback()
    }
    const timeoutId = window.setTimeout(() => {
      settle(() => {
        image.src = ''
        reject(
          new Error('The image took too long to load. Check the link and try again.')
        )
      })
    }, timeoutMs)

    image.onload = () => {
      settle(() => {
        if (image.naturalWidth === 0 || image.naturalHeight === 0) {
          reject(new Error('The file does not contain a readable image.'))
        } else {
          resolve(image)
        }
      })
    }
    image.onerror = () => {
      settle(() => {
        reject(
          new Error(
            'Could not load that image. Use a direct PNG, JPG or WebP link.'
          )
        )
      })
    }
    image.src = source
  })
}

export function normalizeProfileImageUrl(value: string) {
  const trimmed = value.trim()
  if (!trimmed) throw new Error('Enter an image URL or choose a file.')
  if (trimmed.length > 2048) {
    throw new Error('Image URL is too long. Use a direct link to the image.')
  }

  let url: URL
  try {
    url = new URL(trimmed, window.location.origin)
  } catch {
    throw new Error('Enter a valid image URL, for example https://example.com/avatar.png.')
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('Only HTTP or HTTPS image links are allowed.')
  }
  if (url.username || url.password) {
    throw new Error('Image links containing credentials are not allowed.')
  }
  return url.toString()
}

export async function resolveProfileImageUrl(value: string) {
  const url = normalizeProfileImageUrl(value)
  const image = await loadImage(url)
  if (
    image.naturalWidth > MAX_REMOTE_SIDE ||
    image.naturalHeight > MAX_REMOTE_SIDE
  ) {
    throw new Error('Image dimensions are too large for a profile image.')
  }
  return url
}

export async function resolveProfileImageFile(file: File) {
  if (!acceptedTypes.has(file.type)) {
    throw new Error('Choose a PNG, JPG or WebP image.')
  }
  if (file.size === 0) {
    throw new Error('The selected file is empty.')
  }
  if (file.size > MAX_PROFILE_IMAGE_BYTES) {
    throw new Error('Image must be 2 MB or smaller.')
  }

  const objectUrl = URL.createObjectURL(file)
  try {
    const image = await loadImage(objectUrl)
    if (
      image.naturalWidth > MAX_UPLOAD_SIDE ||
      image.naturalHeight > MAX_UPLOAD_SIDE
    ) {
      throw new Error('Image dimensions must be 4096 px or smaller.')
    }

    const side = Math.min(image.naturalWidth, image.naturalHeight)
    const sourceX = (image.naturalWidth - side) / 2
    const sourceY = (image.naturalHeight - side) / 2
    const canvas = document.createElement('canvas')
    canvas.width = AVATAR_SIDE
    canvas.height = AVATAR_SIDE
    const context = canvas.getContext('2d')
    if (!context) throw new Error('This browser cannot process the image.')
    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = 'high'
    context.drawImage(
      image,
      sourceX,
      sourceY,
      side,
      side,
      0,
      0,
      AVATAR_SIDE,
      AVATAR_SIDE
    )
    const dataUrl = canvas.toDataURL('image/webp', 0.86)
    if (!dataUrl.startsWith('data:image/')) {
      throw new Error('Could not prepare the image for upload.')
    }
    return dataUrl
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}
