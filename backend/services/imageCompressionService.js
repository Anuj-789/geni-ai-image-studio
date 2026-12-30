
import sharp from "sharp";

const MAX_OUTPUT_SIZE = 2 * 1024 * 1024;

const MAX_DIMENSION = 1200;
const FALLBACK_DIMENSION = 800;

const MAX_INPUT_PIXELS = 40_000_000;

const ALLOWED_FORMATS = ["jpeg", "png", "webp"];

export const compressImage = async (fileBuffer) => {
  // Step 1: Verify actual image format and metadata
  const metadata = await sharp(fileBuffer, {
    failOn: "error",
    limitInputPixels: MAX_INPUT_PIXELS,
  }).metadata();

  if (!ALLOWED_FORMATS.includes(metadata.format)) {
    throw new Error(
      "Only JPG, PNG and WEBP images are allowed"
    );
  }

  if (!metadata.width || !metadata.height) {
    throw new Error("Invalid image dimensions");
  }

  // Step 2: Try compression with different quality levels
  let quality = 80;
  let output;

  while (quality >= 30) {
    output = await sharp(fileBuffer, {
      failOn: "error",
      limitInputPixels: MAX_INPUT_PIXELS,
    })
      .rotate()
      .resize({
        width: MAX_DIMENSION,
        height: MAX_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality,
        effort: 5,
      })
      .toBuffer();

    if (output.length <= MAX_OUTPUT_SIZE) {
      const finalMetadata = await sharp(output).metadata();

      return {
        buffer: output,
        mimetype: "image/webp",
        size: output.length,
        width: finalMetadata.width,
        height: finalMetadata.height,
        format: "webp",
        quality,
      };
    }

    quality -= 10;
  }

  // Step 3: Final attempt with smaller dimensions
  output = await sharp(fileBuffer, {
    failOn: "error",
    limitInputPixels: MAX_INPUT_PIXELS,
  })
    .rotate()
    .resize({
      width: FALLBACK_DIMENSION,
      height: FALLBACK_DIMENSION,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({
      quality: 30,
      effort: 6,
    })
    .toBuffer();

  // Step 4: Ensure final image is below 2 MB
  if (output.length > MAX_OUTPUT_SIZE) {
    throw new Error(
      "Unable to compress image below 2 MB"
    );
  }

  const finalMetadata = await sharp(output).metadata();

  return {
    buffer: output,
    mimetype: "image/webp",
    size: output.length,
    width: finalMetadata.width,
    height: finalMetadata.height,
    format: "webp",
    quality: 30,
  };
};
