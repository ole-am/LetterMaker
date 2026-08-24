<template>
    <div class="letter-page">
        <div class="container">
            <div class="section">
                <h2 class="letter_page_heading">{{ t('lettermaker', 'LetterMaker') }}</h2>

                <div class="address_form">
                    <div class="recipient_address">
                        <h4>{{ t('lettermaker', 'Recipient') }}</h4>
                        <NcTextField class="required-field" :label="t('lettermaker', 'Name')"
                            :show-trailing-button="false" :required="true" v-model="recipient_name" />

                        <NcTextField :label="t('lettermaker', 'Additional infos')" :show-trailing-button="false"
                            v-model="recipient_info" />
                        <NcTextField class="required-field" :label="t('lettermaker', 'Street')"
                            :show-trailing-button="false" :required="true" v-model="recipient_street" />

                        <div class="grid grid-2">
                            <NcTextField class="required-field" :label="t('lettermaker', 'ZIP Code')"
                                :show-trailing-button="false" :required="true" v-model="recipient_zip" />
                            <NcTextField class="required-field" :label="t('lettermaker', 'City')"
                                :show-trailing-button="false" :required="true" v-model="recipient_city" />
                        </div>

                    </div>
                    <div class="address_form_spacer" aria-hidden="true"></div>
                    <div class="sender_address">
                        <div class="sender_heading_row">
                            <h4>{{ t('lettermaker', 'Sender') }}</h4>
                            <NcActions class="sender-preset-trigger" primary :title="senderTriggerLabel"
                                :aria-label="senderTriggerLabel" :open="senderMenuOpen"
                                @update:open="senderMenuOpen = $event">
                                <template #icon>
                                    <span class="sender-preset-trigger-icon">
                                        <Star v-if="hasPreset" :size="20" />
                                        <StarOutline v-else :size="20" />
                                        <span v-if="showChangeDot" class="sender-preset-dot" aria-hidden="true" />
                                    </span>
                                </template>

                                <div class="sender-preset-preview">
                                    <template v-if="hasPreset">
                                        <div class="sender-preset-preview-name">{{ preset.sender_name }}</div>
                                        <div v-if="preset.sender_info">{{ preset.sender_info }}</div>
                                        <div>{{ preset.sender_street }}</div>
                                        <div>{{ preset.sender_zip }} {{ preset.sender_city }}</div>
                                    </template>
                                    <template v-else>
                                        {{ t('lettermaker', 'No sender preset saved yet.') }}
                                    </template>
                                </div>

                                <NcActionButton :disabled="!canLoad" @click="loadDefault">
                                    <template #icon>
                                        <TrayArrowDown :size="20" />
                                    </template>
                                    {{ t('lettermaker', 'Load preset') }}
                                </NcActionButton>
                                <NcActionButton :disabled="!canSave" @click="saveAsDefault">
                                    <template #icon>
                                        <ContentSaveOutline :size="20" />
                                    </template>
                                    {{ t('lettermaker', 'Save as preset') }}
                                </NcActionButton>
                                <NcActionSeparator />
                                <NcActionButton class="action-danger" :disabled="!hasPreset"
                                    @click="confirmDeletePresetOpen = true">
                                    <template #icon>
                                        <Delete :size="20" />
                                    </template>
                                    {{ t('lettermaker', 'Delete preset') }}
                                </NcActionButton>
                            </NcActions>
                        </div>
                        <NcTextField class="required-field" :label="t('lettermaker', 'Name')"
                            :show-trailing-button="false" :required="true" v-model="sender_name" />

                        <NcTextField :label="t('lettermaker', 'Additional infos')" :show-trailing-button="false"
                            v-model="sender_info" />
                        <NcTextField class="required-field" :label="t('lettermaker', 'Street')"
                            :show-trailing-button="false" :required="true" v-model="sender_street" />

                        <div class="grid grid-2">
                            <NcTextField class="required-field" :label="t('lettermaker', 'ZIP Code')"
                                :show-trailing-button="false" :required="true" v-model="sender_zip" />
                            <NcTextField class="required-field" :label="t('lettermaker', 'City')"
                                :show-trailing-button="false" :required="true" v-model="sender_city" />
                        </div>
                    </div>
                </div>
                <br>
                <div class="subject_date_row">
                    <div class="subject_left_column">
                        <NcTextField type="text" :placeholder="t('lettermaker', 'Subject')" v-model="subject" />
                    </div>
                    <NcDateTimePicker v-model="dateValue" :label="t('lettermaker', 'Date') + ': ' + formattedDate"
                        :show-trailing-button="false" />
                </div>
                <br>
                <div class="letter-editor-wrap">
                    <div ref="editorRoot" class="quill-editor"></div>
                    <Teleport v-if="signatureToolbarSlot" :to="signatureToolbarSlot">
                        <NcActions :menu-name="t('lettermaker', 'Signature')" variant="primary"
                            :aria-label="t('lettermaker', 'Signature options')" :open="signatureMenuOpen"
                            @update:open="signatureMenuOpen = $event">
                            <NcActionButton close-after-click @click="onUploadSignatureClick">
                                <template #icon>
                                    <ImageEditOutline v-if="signature_file_name" :size="20" />
                                    <Upload v-else :size="20" />
                                </template>
                                {{ signature_file_name ? t('lettermaker', 'Replace signature') : t('lettermaker',
                                    'Upload signature') }}
                            </NcActionButton>

                            <NcActionButton :disabled="!canInsertSignature" :title="insertSignatureTooltip"
                                close-after-click @click="onInsertSignatureClick">
                                <template #icon>
                                    <Draw :size="20" />
                                </template>
                                {{ t('lettermaker', 'Insert signature') }}
                            </NcActionButton>

                            <NcActionSeparator />

                            <NcActionButton :disabled="!canSaveSignatureAsDefault" :title="saveSignatureTooltip"
                                close-after-click @click="onSaveSignatureAsDefaultClick">
                                <template #icon>
                                    <ContentSaveOutline :size="20" />
                                </template>
                                {{ t('lettermaker', 'Save as preset') }}
                            </NcActionButton>
                            <NcActionButton class="action-danger" :disabled="!hasDefaultSignature"
                                :title="deleteSignatureTooltip" close-after-click
                                @click="confirmDeleteSignatureOpen = true">
                                <template #icon>
                                    <Delete :size="20" />
                                </template>
                                {{ t('lettermaker', 'Delete preset') }}
                            </NcActionButton>
                        </NcActions>
                        <input ref="signatureUploadInput" type="file" accept="image/png" style="display: none"
                            @change="onSignatureFileChange" />
                    </Teleport>
                </div>
                <br>

                <br>
                <NcFilePicker ref="picker" directory @pick="selectedFiles = $event" />
                <div class="letter_actions_row">
                    <div class="letter_actions_letter">
                        <NcButton class="letter_actions_print" variant="primary" :value="'letter'" @click="printLetter">
                            {{ t('lettermaker', 'Print Letter') }}
                        </NcButton>
                    </div>
                    <div class="letter_actions_right">
                        <div class="letter_actions_stamp">
                            <NcButton variant="primary" @click="$refs.stampUpload.click()">
                                {{ stamp_file_name ? '✅ ' + t('lettermaker', 'Stamp uploaded') : t('lettermaker',
                                    'Upload stamp') }}
                            </NcButton>
                            <input ref="stampUpload" type="file" accept="application/pdf" style="display: none"
                                @change="handleStampFile" />
                        </div>
                        <div class="letter_actions_envelope">
                            <select v-model="selected_envelope_template" class="envelope_type_select">
                                <option v-for="template in envelopeTemplates" :key="template.id" :value="template.id">
                                    {{ template.name }}
                                </option>
                            </select>
                            <NcButton variant="primary" @click="printEnvelope">
                                {{ t('lettermaker', 'Print Envelope') }}
                            </NcButton>
                        </div>
                    </div>
                </div>
                <PrintTemplateDialog :open="templatePickerOpen" :templates="letterTemplates"
                    :model-value="selected_letter_template" :fields="previewFields"
                    @update:open="closeTemplatePicker" @update:model-value="selected_letter_template = $event"
                    @confirm="confirmPrintLetter" />
                <NcDialog :open="modal" :name="t('lettermaker', 'Information')" @close="closeMissingFieldsModal">
                    <div class="error_model_content">
                        {{ t('lettermaker', 'Please fill in missing fields') }}
                    </div>
                    <template #actions>
                        <NcButton variant="primary" @click="closeMissingFieldsModal">Ok</NcButton>
                    </template>
                </NcDialog>
                <NcDialog :open="confirmDeletePresetOpen" :name="t('lettermaker', 'Delete sender preset?')"
                    @update:open="confirmDeletePresetOpen = $event">
                    <div class="error_model_content">
                        {{ t('lettermaker', 'This removes your saved sender preset. This cannot be undone.') }}
                    </div>
                    <template #actions>
                        <NcButton variant="tertiary" @click="confirmDeletePresetOpen = false">
                            {{ t('lettermaker', 'Cancel') }}
                        </NcButton>
                        <NcButton variant="error" @click="onConfirmDeletePreset">
                            {{ t('lettermaker', 'Delete preset') }}
                        </NcButton>
                    </template>
                </NcDialog>
                <NcDialog :open="confirmDeleteSignatureOpen" :name="t('lettermaker', 'Delete signature preset?')"
                    @update:open="confirmDeleteSignatureOpen = $event">
                    <div class="error_model_content">
                        {{ t('lettermaker', 'This removes your saved signature preset. This cannot be undone.') }}
                    </div>
                    <template #actions>
                        <NcButton variant="tertiary" @click="confirmDeleteSignatureOpen = false">
                            {{ t('lettermaker', 'Cancel') }}
                        </NcButton>
                        <NcButton variant="error" @click="onConfirmDeleteSignature">
                            {{ t('lettermaker', 'Delete preset') }}
                        </NcButton>
                    </template>
                </NcDialog>
            </div>
        </div>
    </div>
</template>

<script>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import NcDialog from '@nextcloud/vue/components/NcDialog'
import NcTextField from '@nextcloud/vue/components/NcTextField'
import NcDateTimePicker from '@nextcloud/vue/components/NcDateTimePicker'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcActions from '@nextcloud/vue/components/NcActions'
import NcActionButton from '@nextcloud/vue/components/NcActionButton'
import NcActionSeparator from '@nextcloud/vue/components/NcActionSeparator'
import Star from 'vue-material-design-icons/Star.vue'
import StarOutline from 'vue-material-design-icons/StarOutline.vue'
import TrayArrowDown from 'vue-material-design-icons/TrayArrowDown.vue'
import ContentSaveOutline from 'vue-material-design-icons/ContentSaveOutline.vue'
import Delete from 'vue-material-design-icons/Delete.vue'
import Draw from 'vue-material-design-icons/Draw.vue'
import Upload from 'vue-material-design-icons/Upload.vue'
import ImageEditOutline from 'vue-material-design-icons/ImageEditOutline.vue'
import { translate as t } from '@nextcloud/l10n'
import { showError, showSuccess } from '@nextcloud/dialogs'
import { useEnvelopeTemplates } from '../composables/useEnvelopeTemplates'
import { useLetterTemplates } from '../composables/useLetterTemplates'
import { useLetterEditor } from '../composables/useLetterEditor'
import { useLetterForm } from '../composables/useLetterForm'
import { useDocumentPrint } from '../composables/useDocumentPrint'
import { useStampUpload } from '../composables/useStampUpload'
import { useSignatureUpload } from '../composables/useSignatureUpload'
import { useSenderPreset } from '../composables/useSenderPreset'
import PrintTemplateDialog from '../components/PrintTemplateDialog.vue'

export default {
    name: 'LetterView',
    components: {
        PrintTemplateDialog,
        NcDialog,
        NcTextField,
        NcDateTimePicker,
        NcButton,
        NcActions,
        NcActionButton,
        NcActionSeparator,
        Star,
        StarOutline,
        TrayArrowDown,
        ContentSaveOutline,
        Delete,
        Draw,
        Upload,
        ImageEditOutline,
    },
    setup() {
        const form = useLetterForm()
        const letterTemplates = useLetterTemplates()
        const signature = useSignatureUpload({ templateName: letterTemplates.selected_letter_template })
        const editor = useLetterEditor({ signature })
        const templates = useEnvelopeTemplates()
        const stamp = useStampUpload()
        const senderPreset = useSenderPreset({ form, signature })
        const documentPrint = useDocumentPrint({
            form,
            editor,
            templates,
            letterTemplates,
            stamp,
        })

        // Dev helper: pressing Ctrl three times in quick succession fills the
        // recipient/sender fields, subject and letter text with dummy data.
        // No visual/cursor side effects.
        let devFillCtrlCount = 0
        let devFillCtrlTimer = null
        function handleDevFillKeydown(event) {
            if (event.key !== 'Control') return
            devFillCtrlCount += 1
            clearTimeout(devFillCtrlTimer)
            devFillCtrlTimer = setTimeout(() => { devFillCtrlCount = 0 }, 800)
            if (devFillCtrlCount >= 3) {
                devFillCtrlCount = 0
                form.recipient_name.value = 'Max Mustermann'
                form.recipient_street.value = 'Musterstraße 1'
                form.recipient_zip.value = '12345'
                form.recipient_city.value = 'Musterort'
                form.sender_name.value = 'Erika Musterfrau'
                form.sender_street.value = 'Beispielweg 5'
                form.sender_zip.value = '54321'
                form.sender_city.value = 'Musterhausen'
                form.subject.value = 'Testschreiben zu Anschauungszwecken'
                editor.fillDummyText()
            }
        }
        onMounted(() => {
            window.addEventListener('keydown', handleDevFillKeydown)
        })
        onUnmounted(() => {
            window.removeEventListener('keydown', handleDevFillKeydown)
            clearTimeout(devFillCtrlTimer)
        })

        const senderTriggerLabel = computed(() => senderPreset.hasPreset.value
            ? t('lettermaker', 'Sender preset')
            : t('lettermaker', 'No sender preset yet'))

        const signatureMenuOpen = ref(false)
        const confirmDeletePresetOpen = ref(false)
        const confirmDeleteSignatureOpen = ref(false)
        const signatureUploadInput = ref(null)

        const canInsertSignature = computed(() =>
            Boolean(signature.signature_file_name.value) && !signature.signatureInserted.value)
        const canSaveSignatureAsDefault = computed(() =>
            Boolean(signature.signature_file_name.value) && signature.isSignatureDirty.value)

        const insertSignatureTooltip = computed(() => {
            if (!signature.signature_file_name.value) return t('lettermaker', 'Upload a signature first')
            if (signature.signatureInserted.value) return t('lettermaker', 'Already inserted in the letter')
            return ''
        })
        const saveSignatureTooltip = computed(() => {
            if (!signature.signature_file_name.value) return t('lettermaker', 'Upload a signature first')
            if (!signature.isSignatureDirty.value) return t('lettermaker', 'Already saved as preset')
            return ''
        })
        const deleteSignatureTooltip = computed(() =>
            signature.hasDefaultSignature.value ? '' : t('lettermaker', 'No signature preset saved'))

        function onUploadSignatureClick() {
            signatureUploadInput.value?.click()
        }

        async function onInsertSignatureClick() {
            if (!canInsertSignature.value) return
            try {
                await editor.insertSignature()
                showSuccess(t('lettermaker', 'Signature inserted.'))
            } catch (e) {
                showError(t('lettermaker', 'Could not insert the signature.'))
            }
        }

        async function onSaveSignatureAsDefaultClick() {
            if (!canSaveSignatureAsDefault.value) return
            try {
                await signature.saveSignatureAsDefault()
                showSuccess(t('lettermaker', 'Signature saved as preset.'))
            } catch (e) {
                showError(t('lettermaker', 'Could not save the signature preset.'))
            }
        }

        async function onSignatureFileChange(event) {
            const hadSignatureBefore = Boolean(signature.signature_file_name.value)
            await signature.handleSignatureFile(event)
            if (signature.signature_file_name.value) {
                showSuccess(hadSignatureBefore
                    ? t('lettermaker', 'Signature replaced.')
                    : t('lettermaker', 'Signature uploaded.'))
            }
            event.target.value = ''
        }

        async function onConfirmDeletePreset() {
            await senderPreset.deleteDefault()
            confirmDeletePresetOpen.value = false
        }

        async function onConfirmDeleteSignature() {
            try {
                await signature.deleteDefaultSignature()
                showSuccess(t('lettermaker', 'Signature preset deleted.'))
            } catch (e) {
                showError(t('lettermaker', 'Could not delete the signature preset.'))
            } finally {
                confirmDeleteSignatureOpen.value = false
            }
        }

        return {
            t,
            ...form,
            ...editor,
            ...templates,
            ...letterTemplates,
            ...stamp,
            ...signature,
            ...senderPreset,
            ...documentPrint,
            senderTriggerLabel,
            signatureMenuOpen,
            confirmDeletePresetOpen,
            confirmDeleteSignatureOpen,
            signatureUploadInput,
            canInsertSignature,
            canSaveSignatureAsDefault,
            insertSignatureTooltip,
            saveSignatureTooltip,
            deleteSignatureTooltip,
            onUploadSignatureClick,
            onInsertSignatureClick,
            onSaveSignatureAsDefaultClick,
            onSignatureFileChange,
            onConfirmDeletePreset,
            onConfirmDeleteSignature,
        }
    },
}
</script>
