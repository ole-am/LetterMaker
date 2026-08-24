<template>
    <NcDialog :open="open" :name="t('lettermaker', 'Print letter')" size="large"
        content-classes="print-template-dialog" @update:open="$emit('update:open', $event)">
        <div class="print-template-dialog-body">
            <div class="print-template-list" role="listbox" :aria-label="t('lettermaker', 'Letter templates')">
                <button v-for="template in templates" :key="template.id" type="button" class="print-template-item"
                    :class="{ 'print-template-item--selected': template.id === modelValue }"
                    role="option" :aria-selected="template.id === modelValue" @click="selectTemplate(template.id)">
                    <span class="print-template-item-text">
                        <span class="print-template-item-name">{{ template.name }}</span>
                    </span>
                </button>
            </div>
            <div class="print-template-stage">
                <TemplatePreviewFrame :html="previews[selectedTemplate && selectedTemplate.id]" :width="246"
                    :title="selectedTemplate && selectedTemplate.name" />
                <div v-if="selectedTemplate" class="print-template-stage-caption">
                    {{ selectedTemplate.name }}
                </div>
            </div>
        </div>
        <template #actions>
            <NcButton variant="tertiary" @click="$emit('update:open', false)">
                {{ t('lettermaker', 'Cancel') }}
            </NcButton>
            <NcButton variant="primary" :disabled="!selectedTemplate" @click="$emit('confirm')">
                {{ t('lettermaker', 'Print with this template') }}
            </NcButton>
        </template>
    </NcDialog>
</template>

<script>
import { computed, reactive, watch } from 'vue'
import NcDialog from '@nextcloud/vue/components/NcDialog'
import NcButton from '@nextcloud/vue/components/NcButton'
import { translate as t } from '@nextcloud/l10n'
import { previewLetterTemplate } from '../services/letterService'
import TemplatePreviewFrame from './TemplatePreviewFrame.vue'

export default {
    name: 'PrintTemplateDialog',
    components: {
        NcDialog,
        NcButton,
        TemplatePreviewFrame,
    },
    props: {
        open: {
            type: Boolean,
            default: false,
        },
        templates: {
            type: Array,
            default: () => [],
        },
        modelValue: {
            type: String,
            default: '',
        },
        fields: {
            type: Object,
            default: () => ({}),
        },
    },
    emits: ['update:open', 'update:modelValue', 'confirm'],
    setup(props, { emit }) {
        const previews = reactive({})

        const selectedTemplate = computed(() => (
            props.templates.find((template) => template.id === props.modelValue) || props.templates[0] || null
        ))

        function selectTemplate(id) {
            emit('update:modelValue', id)
        }

        async function loadMissingPreviews() {
            const missing = props.templates.filter((template) => !(template.id in previews))
            await Promise.all(missing.map(async (template) => {
                try {
                    previews[template.id] = await previewLetterTemplate({
                        fields: props.fields,
                        templateName: template.id,
                    })
                } catch (error) {
                    console.error('Failed to load template preview:', template.id, error)
                    previews[template.id] = ''
                }
            }))
        }

        watch(() => props.open, (isOpen) => {
            if (isOpen) {
                loadMissingPreviews()
            }
        })

        watch(() => props.templates, () => {
            if (props.open) {
                loadMissingPreviews()
            }
        })

        return {
            t,
            previews,
            selectedTemplate,
            selectTemplate,
        }
    },
}
</script>
