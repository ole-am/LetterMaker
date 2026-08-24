// Client-side helpers to keep uploaded signature images at a sane resolution
// and to compute how they should be displayed/printed within a fixed-size box.

function loadImage(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file)
        const img = new Image()
        img.onload = () => {
            URL.revokeObjectURL(url)
            resolve(img)
        }
        img.onerror = (err) => {
            URL.revokeObjectURL(url)
            reject(err)
        }
        img.src = url
    })
}

/**
 * Downscale a PNG signature so it never exceeds the given print box at the
 * given DPI. Never upscales. Re-encoding via canvas also strips any embedded
 * DPI metadata (pHYs chunk) that could otherwise make mPDF and the browser
 * disagree about the image's physical size.
 */
export async function downscaleSignaturePng(file, { maxWidthMm, maxHeightMm, dpi = 300 } = {}) {
    const img = await loadImage(file)

    const maxWidthPx = Math.round((maxWidthMm / 25.4) * dpi)
    const maxHeightPx = Math.round((maxHeightMm / 25.4) * dpi)
    const scale = Math.min(maxWidthPx / img.naturalWidth, maxHeightPx / img.naturalHeight, 1)

    if (scale === 1) {
        return file
    }

    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    return new File([blob], file.name || 'signature.png', { type: 'image/png' })
}

/**
 * Compute the display size (in mm) of an image so it fits inside a
 * maxWidthMm x maxHeightMm box while preserving its aspect ratio, without
 * ever upscaling beyond the box.
 */
export function computeContainFitMm(naturalWidth, naturalHeight, maxWidthMm, maxHeightMm) {
    const aspect = naturalWidth / naturalHeight
    const boxAspect = maxWidthMm / maxHeightMm

    if (aspect >= boxAspect) {
        return { widthMm: maxWidthMm, heightMm: maxWidthMm / aspect }
    }
    return { widthMm: maxHeightMm * aspect, heightMm: maxHeightMm }
}

export { loadImage }
