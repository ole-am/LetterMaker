import { onMounted, ref, watch } from 'vue'
import { downscaleSignaturePng } from '../utils/imageResize'
import {
    deleteSignaturePreset,
    fetchSignaturePlacement,
    uploadSignaturePreset,
} from '../services/signaturePresetService'

const ACCEPTED_SIGNATURE_TYPES = ['image/png']
const DEFAULT_PLACEMENT = { maxWidthMm: 50, maxHeightMm: 18 }

export function useSignatureUpload({ templateName } = {}) {
    const signature_file = ref(null)
    const signature_file_name = ref('')
    const isSignatureDirty = ref(false)
    const signatureInserted = ref(false)
    const hasDefaultSignature = ref(false)
    const signaturePlacement = ref(DEFAULT_PLACEMENT)

    function setSignatureFile(file, { dirty = false } = {}) {
        signature_file.value = file
        signature_file_name.value = file?.name ?? ''
        isSignatureDirty.value = dirty
        signatureInserted.value = false
    }

    function markSignatureSynced() {
        isSignatureDirty.value = false
    }

    async function handleSignatureFile(event) {
        const file = event?.target?.files?.[0] ?? null
        if (!file || !ACCEPTED_SIGNATURE_TYPES.includes(file.type)) {
            setSignatureFile(null)
            return
        }

        const scaled = await downscaleSignaturePng(file, signaturePlacement.value)
        setSignatureFile(scaled, { dirty: true })
    }

    // Persists the currently picked signature as the user's default. Distinct
    // from saving the sender preset - this only touches the signature.
    async function saveSignatureAsDefault() {
        if (!signature_file.value) return
        await uploadSignaturePreset(signature_file.value)
        markSignatureSynced()
        hasDefaultSignature.value = true
    }

    async function deleteDefaultSignature() {
        await deleteSignaturePreset()
        hasDefaultSignature.value = false
        if (!isSignatureDirty.value) {
            setSignatureFile(null)
        }
    }

    async function loadSignaturePlacement() {
        try {
            signaturePlacement.value = await fetchSignaturePlacement(templateName?.value)
        } catch (e) {
            // Keep the default box; the editor/upload still work without the
            // template-specific sizing.
        }
    }

    onMounted(loadSignaturePlacement)

    if (templateName) {
        watch(templateName, (value, oldValue) => {
            if (value && value !== oldValue) {
                loadSignaturePlacement()
            }
        })
    }

    return {
        signature_file,
        signature_file_name,
        isSignatureDirty,
        signatureInserted,
        hasDefaultSignature,
        signaturePlacement,
        setSignatureFile,
        markSignatureSynced,
        handleSignatureFile,
        saveSignatureAsDefault,
        deleteDefaultSignature,
    }
}
