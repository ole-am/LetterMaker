import { onBeforeUnmount, onMounted, ref } from 'vue'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'
import { computeContainFitMm } from '../utils/imageResize'
import { mmToPx } from '../utils/units'

const TOOLBAR_OPTIONS = [
    ['bold', 'italic', 'underline', 'strike'],
    [{ header: 1 }, { header: 2 }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ indent: '-1' }, { indent: '+1' }],
    [{ align: [] }],
    ['link'],
    ['clean'],
]

const DEFAULT_PLACEMENT = { maxWidthMm: 70, maxHeightMm: 25 }

const DUMMY_LOREM_HTML = '<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod '
    + 'tempor incididunt ut labore et dolore magna aliqua.</p>'
    + '<p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea '
    + 'commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum '
    + 'dolore eu fugiat nulla pariatur.</p>'
    + '<p>Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit '
    + 'anim id est laborum.</p>'

function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(file)
    })
}

function readImageDimensions(dataUrl) {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
        img.onerror = reject
        img.src = dataUrl
    })
}

export function useLetterEditor({ signature } = {}) {
    const editorRoot = ref(null)
    const editor = ref(null)
    const lettertext_html = ref('')
    const lettertext = ref('')
    // DOM node appended to Quill's own (non-Vue) toolbar row, so Vue content
    // (the Signature control) can be teleported to live inline at its end
    // instead of floating over the editor.
    const signatureToolbarSlot = ref(null)
    // Index at which the signature embed was last inserted, so a later
    // "Delete signature" can remove it again. Best effort only - if the
    // surrounding text was edited afterwards the index may no longer point
    // at the embed, in which case removal is silently skipped.
    const lastSignatureInsertIndex = ref(null)

    function syncEditorContent() {
        if (!editor.value) {
            return false
        }
        lettertext_html.value = editor.value.root.innerHTML
        lettertext.value = editor.value.getText()
        return true
    }

    function handleEditorInput() {
        syncEditorContent()
    }

    function getPlacement() {
        return signature?.signaturePlacement?.value ?? DEFAULT_PLACEMENT
    }

    async function insertSignature() {
        const file = signature?.signature_file?.value
        if (!file || !editor.value) {
            return
        }
        const dataUrl = await readFileAsDataUrl(file)
        const { width, height } = await readImageDimensions(dataUrl)
        const { maxWidthMm, maxHeightMm } = getPlacement()
        const { widthMm, heightMm } = computeContainFitMm(width, height, maxWidthMm, maxHeightMm)

        const range = editor.value.getSelection()
        const index = range ? range.index : editor.value.getLength()
        editor.value.insertEmbed(index, 'image', dataUrl, 'user')
        editor.value.formatText(index, 1, {
            width: Math.round(mmToPx(widthMm)),
            height: Math.round(mmToPx(heightMm)),
        }, 'user')
        editor.value.setSelection(index + 1, 0, 'user')
        lastSignatureInsertIndex.value = index
        if (signature) {
            signature.signatureInserted.value = true
        }
        syncEditorContent()
    }

    // Dev helper: replaces the letter body with placeholder Lorem Ipsum
    // paragraphs, e.g. for previewing layout/pagination.
    function fillDummyText() {
        if (!editor.value) {
            return
        }
        editor.value.setText('')
        editor.value.clipboard.dangerouslyPasteHTML(0, DUMMY_LOREM_HTML, 'user')
        syncEditorContent()
    }

    function removeInsertedSignature() {
        const index = lastSignatureInsertIndex.value
        if (index === null || !editor.value) {
            return
        }
        const [leaf] = editor.value.getLeaf(index)
        if (leaf?.domNode?.tagName === 'IMG') {
            editor.value.deleteText(index, 1, 'user')
            syncEditorContent()
        }
        lastSignatureInsertIndex.value = null
    }

    onMounted(() => {
        editor.value = new Quill(editorRoot.value, {
            theme: 'snow',
            modules: {
                toolbar: TOOLBAR_OPTIONS,
            },
        })
        editor.value.on('text-change', handleEditorInput)

        // Create a slot next to (NOT inside) Quill's own toolbar DOM so the
        // Signature control (a Vue component) can be teleported into it and
        // rendered with Nextcloud's own button styles. Quill's toolbar CSS
        // (.ql-snow.ql-toolbar button) unconditionally restyles every
        // <button> nested under the toolbar - float, fixed 28x24 size, no
        // background - which is more specific than Nextcloud's own button
        // rules and would otherwise squash/clip the teleported control.
        // The slot is positioned over the toolbar's top-right corner via
        // CSS instead (see .signature-toolbar-slot in quill.css).
        const toolbarContainer = editor.value.getModule('toolbar')?.container
        if (toolbarContainer?.parentNode) {
            const slot = document.createElement('span')
            slot.className = 'signature-toolbar-slot'
            toolbarContainer.parentNode.insertBefore(slot, toolbarContainer.nextSibling)
            signatureToolbarSlot.value = slot
        }
    })

    onBeforeUnmount(() => {
        if (editor.value) {
            editor.value.off('text-change', handleEditorInput)
        }
        editor.value = null
        signatureToolbarSlot.value = null
    })

    return {
        editorRoot,
        signatureToolbarSlot,
        lettertext_html,
        lettertext,
        syncEditorContent,
        insertSignature,
        removeInsertedSignature,
        fillDummyText,
    }
}
