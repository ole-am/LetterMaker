import { onMounted, ref } from 'vue'
import { fetchTemplates } from '../services/templateService'

export function useLetterTemplates() {
    const letterTemplates = ref([])
    const selected_letter_template = ref('')

    async function loadLetterTemplates() {
        try {
            const allTemplates = await fetchTemplates()
            letterTemplates.value = allTemplates.filter((template) => template.type === 'letter')
            if (letterTemplates.value.length > 0 && !selected_letter_template.value) {
                selected_letter_template.value = letterTemplates.value[0].id
            }
        } catch (error) {
            console.error('Failed to load letter templates:', error)
        }
    }

    onMounted(loadLetterTemplates)

    return {
        letterTemplates,
        selected_letter_template,
    }
}
