import type FbButton from './components/ui/FbButton.vue'
import type FbInput from './components/ui/FbInput.vue'
import type FbTextarea from './components/ui/FbTextarea.vue'
import type FbSelect from './components/ui/FbSelect.vue'
import type FbSegmented from './components/ui/FbSegmented.vue'
import type FbToggle from './components/ui/FbToggle.vue'
import type FbNumber from './components/ui/FbNumber.vue'
import type FbBadge from './components/ui/FbBadge.vue'

declare module 'vue' {
  export interface GlobalComponents {
    FbButton: typeof FbButton
    FbInput: typeof FbInput
    FbTextarea: typeof FbTextarea
    FbSelect: typeof FbSelect
    FbSegmented: typeof FbSegmented
    FbToggle: typeof FbToggle
    FbNumber: typeof FbNumber
    FbBadge: typeof FbBadge
  }
}

export {}
