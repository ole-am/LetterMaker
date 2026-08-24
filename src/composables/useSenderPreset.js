import { computed, onMounted, ref } from 'vue'
import { translate as t } from '@nextcloud/l10n'
import { showError, showSuccess } from '@nextcloud/dialogs'
import { deleteSenderPreset, fetchSenderPreset, saveSenderPreset } from '../services/senderPresetService'
import { fetchSignaturePreset } from '../services/signaturePresetService'

const SENDER_PRESET_FIELDS = ['sender_name', 'sender_info', 'sender_street', 'sender_zip', 'sender_city']

export function useSenderPreset({ form, signature = null }) {
    const senderMenuOpen = ref(false)
    const preset = ref(null)

    const hasPreset = computed(() => preset.value !== null)

    const isEmpty = computed(() =>
        SENDER_PRESET_FIELDS.every((field) => !String(form[field].value ?? '').trim()),
    )

    const matchesPreset = computed(() => {
        if (!preset.value) return false
        return SENDER_PRESET_FIELDS.every((field) => form[field].value === preset.value[field])
    })

    const canLoad = computed(() => hasPreset.value && !matchesPreset.value)

    // "Save as default sender" also persists a dirty signature (see
    // useSignatureUpload), so it stays available even if the address
    // already matches the saved default.
    const canSave = computed(() =>
        (!isEmpty.value && !matchesPreset.value) || Boolean(signature?.isSignatureDirty?.value),
    )

    const showChangeDot = computed(() => hasPreset.value && !isEmpty.value && !matchesPreset.value)

    function readSenderFields() {
        const data = {}
        SENDER_PRESET_FIELDS.forEach((field) => { data[field] = form[field].value })
        return data
    }

    function writeSenderFields(data) {
        SENDER_PRESET_FIELDS.forEach((field) => { form[field].value = data?.[field] ?? '' })
    }

    async function loadDefault() {
        if (!canLoad.value) return
        try {
            const { preset: fetched, hasSignature } = await fetchSenderPreset()
            if (fetched) {
                writeSenderFields(fetched)
                preset.value = fetched
            }
            if (signature) {
                signature.hasDefaultSignature.value = hasSignature
                if (hasSignature) {
                    const file = await fetchSignaturePreset()
                    if (file) {
                        signature.setSignatureFile(file, { dirty: false })
                    }
                }
            }
            senderMenuOpen.value = false
            showSuccess(t('lettermaker', 'Sender preset loaded.'))
        } catch (e) {
            showError(t('lettermaker', 'Could not load the sender preset.'))
        }
    }

    async function saveAsDefault() {
        if (!canSave.value) return
        try {
            const data = readSenderFields()
            await saveSenderPreset(data)

            if (signature?.isSignatureDirty?.value && signature?.signature_file?.value) {
                await signature.saveSignatureAsDefault()
            }

            preset.value = data
            senderMenuOpen.value = false
            showSuccess(t('lettermaker', 'Saved as sender preset.'))
        } catch (e) {
            showError(t('lettermaker', 'Could not save the sender preset.'))
        }
    }

    async function deleteDefault() {
        if (!hasPreset.value) return
        try {
            await deleteSenderPreset()
            preset.value = null
            senderMenuOpen.value = false
            showSuccess(t('lettermaker', 'Sender preset deleted.'))
        } catch (e) {
            showError(t('lettermaker', 'Could not delete the sender preset.'))
        }
    }

    onMounted(async () => {
        try {
            const { preset: fetched, hasSignature } = await fetchSenderPreset()
            preset.value = fetched
            if (signature) signature.hasDefaultSignature.value = hasSignature
        } catch (e) {
            // Leave hasPreset false; the sender menu still works for saving a
            // fresh default.
        }
    })

    return {
        senderMenuOpen,
        preset,
        hasPreset,
        isEmpty,
        matchesPreset,
        canLoad,
        canSave,
        showChangeDot,
        loadDefault,
        saveAsDefault,
        deleteDefault,
    }
}
