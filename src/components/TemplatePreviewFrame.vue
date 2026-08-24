<template>
    <div class="template-preview-frame" :style="{ width: width + 'px' }">
        <iframe v-if="html" class="template-preview-frame-iframe" :srcdoc="html" sandbox="" tabindex="-1"
            :title="title" :style="iframeStyle" />
        <div v-else class="template-preview-frame-skeleton" aria-hidden="true" />
    </div>
</template>

<script>
import { computed } from 'vue'

// Reference size the letter templates are authored at: A4 @ 96dpi (210mm x 297mm).
const PAGE_WIDTH = 794
const PAGE_HEIGHT = 1123

export default {
    name: 'TemplatePreviewFrame',
    props: {
        html: {
            type: String,
            default: '',
        },
        width: {
            type: Number,
            required: true,
        },
        title: {
            type: String,
            default: '',
        },
    },
    setup(props) {
        const iframeStyle = computed(() => ({
            width: PAGE_WIDTH + 'px',
            height: PAGE_HEIGHT + 'px',
            transform: `scale(${props.width / PAGE_WIDTH})`,
        }))

        return { iframeStyle }
    },
}
</script>
