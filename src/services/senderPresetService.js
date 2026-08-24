import axios from '@nextcloud/axios'
import { generateUrl } from '@nextcloud/router'

export async function fetchSenderPreset() {
    const response = await axios.get(generateUrl('/apps/lettermaker/api/sender-preset'))
    return {
        preset: response.data?.preset ?? null,
        hasSignature: Boolean(response.data?.hasSignature),
    }
}

export async function saveSenderPreset(data) {
    const payload = new FormData()
    Object.entries(data).forEach(([key, value]) => {
        payload.append(key, value ?? '')
    })
    await axios.post(generateUrl('/apps/lettermaker/api/sender-preset'), payload)
}

export async function deleteSenderPreset() {
    await axios.delete(generateUrl('/apps/lettermaker/api/sender-preset'))
}
