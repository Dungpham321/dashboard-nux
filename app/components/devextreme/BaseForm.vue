<template>
  <div class="form">
    <div class="Title_content text-[22px] mb-1.5" v-if="Title">
      <h4>{{ Title }}</h4>
    </div>

    <div class="content-form">
      <DxForm
        ref="dxFormRef"
        :formData="formData"
        :items="builtItems"
        v-bind="finalOptions"
        @initialized="onInitialized"
        :validationGroup="validationGroup"
      />
    </div>
  </div>
</template>

<script setup>
import { DxForm } from "devextreme-vue/form";
import { ref, computed, defineExpose } from "vue";
import { buildFormItem, createFormOptions } from "@/components/utils/column-form-utils";

const props = defineProps({
  Title: { type: String, default: "" },
  formData: { type: Object, required: true },
  formItems: { type: Array, required: true },
  formOptions: { type: Object, default: () => ({}) },
});

const builtItems = computed(() => props.formItems.map(buildFormItem));
const finalOptions = computed(() => createFormOptions(props.formOptions));

const dxFormRef = ref(null);
const formInstance = ref(null);

const onInitialized = (e) => {
  formInstance.value = e.component;
};
const validationGroup = `form-${Math.random().toString(36).substring(2, 9)}`;
// ✅ expose instance rõ ràng để cha gọi được
defineExpose({
  getInstance: () => formInstance.value,
  formInstance,
  validationGroup
});
</script>