import { manipulateAsync, SaveFormat } from 'expo-image-manipulator'

const MAX_DIMENSION = 1200
const COMPRESSION_QUALITY = 0.7

export async function compressPhoto(uri: string): Promise<string> {
  const result = await manipulateAsync(
    uri,
    [{ resize: { width: MAX_DIMENSION } }],
    {
      compress: COMPRESSION_QUALITY,
      format: SaveFormat.JPEG,
    },
  )
  return result.uri
}
