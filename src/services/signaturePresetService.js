import axios from '@nextcloud/axios'
import { generateUrl } from '@nextcloud/router'

export async function fetchSignaturePreset() {
    const response = await axios.get(generateUrl('/apps/lettermaker/api/signature'), {
        responseType: 'blob',
        validateStatus: (status) => status === 200 || status === 404,
    })
    if (response.status === 404) {
        return null
    }
    return new File([response.data], 'signature.png', { type: 'image/png' })
}

export async function uploadSignaturePreset(file) {
    const payload = new FormData()
    payload.append('signature_png', file, file.name || 'signature.png')
    await axios.post(generateUrl('/apps/lettermaker/api/signature'), payload)
}

export async function deleteSignaturePreset() {
    await axios.delete(generateUrl('/apps/lettermaker/api/signature'))
}

export async function fetchSignaturePlacement(templateName) {
    const response = await axios.get(generateUrl('/apps/lettermaker/api/signature-placement'), {
        params: templateName ? { template_name: templateName } : {},
    })
    return response.data
}
