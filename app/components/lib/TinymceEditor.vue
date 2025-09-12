<!-- TinyEditor.vue -->
<template>
  <Editor
    :api-key="apiKey"
    :init="defaultInit"
    :model-value="localValue"
    @update:model-value="updateValue"
  />
</template>

<script setup>
import { ref, watch } from 'vue'
import Editor from '@tinymce/tinymce-vue'

// Props & Emits
const props = defineProps({ modelValue: String })
const emit = defineEmits(['update:modelValue'])

// Local copy of modelValue
const localValue = ref(props.modelValue)

// Đồng bộ khi prop thay đổi từ bên ngoài
watch(() => props.modelValue, (newVal) => {
  localValue.value = newVal
})

// Phát sự kiện khi nội dung thay đổi
function updateValue(val) {
  localValue.value = val
  emit('update:modelValue', val)
}

// API Key
const apiKey = 'syv6kw0zlejhabtefxyqoo61b2cic3b26xxxg4zny694ncim'

// Cấu hình TinyMCE
const defaultInit = {
  toolbar_mode: 'sliding',
  plugins: [
    'anchor', 'autolink', 'charmap', 'codesample', 'emoticons', 'link', 'lists', 'media',
    'searchreplace', 'table', 'visualblocks', 'wordcount', 'checklist', 'mediaembed',
    'casechange', 'formatpainter', 'pageembed', 'a11ychecker', 'mentions',
    'tableofcontents', 'footnotes', 'mergetags', 'autocorrect', 'typography',
    'inlinecss', 'markdown'
  ],
  toolbar:
    'undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | link media table mergetags | addcomment showcomments | a11ycheck typography | align lineheight | checklist numlist bullist indent outdent | emoticons charmap | removeformat',
  tinycomments_mode: 'embedded',
  tinycomments_author: 'Author name',
  mergetags_list: [
    { value: 'First.Name', title: 'First Name' },
    { value: 'Email', title: 'Email' }
  ],
  browser_spellcheck: true, // dùng kiểm tra chính tả của trình duyệt thay cho plugin premium
  ai_request: (request, respondWith) =>
    respondWith.string(() => Promise.reject('See docs to implement AI Assistant')),
  uploadcare_public_key: 'a888cf19532b20a8e473'
}
</script>