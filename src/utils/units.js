// Millimeters-per-pixel factor, kept identical to the server-side conversion
// used in TemplateService::convertToMm() (the 'px' branch), so that sizes
// computed here match the geometry mPDF uses when rendering the letter.
export const MM_PER_PX = 0.264583

export function mmToPx(mm) {
    return mm / MM_PER_PX
}

export function pxToMm(px) {
    return px * MM_PER_PX
}
