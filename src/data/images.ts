const images = import.meta.glob(
  '../assets/images/*.{png,jpg,jpeg,webp}',
  {
    eager: true,
    import: 'default',
  },
) as Record<string, string>

export function getRecipeImage(filename: string): string {
  const imagePath = `../assets/images/${filename}`

  return images[imagePath] ?? ''
}

export function resolveRecipeImage(image: string): string {
  if (!image) return ''

  // Uploaded Base64 images
  if (image.startsWith('data:image/')) {
    return image
  }

  // Support paths such as /src/assets/images/tofu-salad.jpg
  const filename = image
    .replace(/^.*\/assets\/images\//, '')
    .split('/')
    .pop() ?? image

  return getRecipeImage(decodeURIComponent(filename))
}
