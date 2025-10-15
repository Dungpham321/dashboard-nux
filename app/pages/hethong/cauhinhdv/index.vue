<template>
    <CustomLoading :visible="isLoading" />
    <BaseForm v-if="isReady" :formData="formData" :formItems="userFormConfig" :formOptions="formOption" :Title="Title"
        ref="childForm">
    </BaseForm>
</template>
<script setup>
definePageMeta({
    layout: "default",
    middleware: ['auth']
});
import { ref, onBeforeMount } from 'vue';
import { PostData, useToast, PutData, GetData } from '@/composables/GlobalService';
import CustomLoading from '~/components/devextreme/CustomLoading.vue';
import BaseForm from '@/components/devextreme/BaseForm.vue';
import { useHead } from 'nuxt/app';
import { TypeToast, ThongBao } from '~/components/enums/ThongBao';
const isLoading = ref(false);
const isReady = ref(false);
const formData = reactive({});
const { showToast } = useToast();
const Title = ref(null);
const childForm = ref(null);

const AccessData = async () => {
    const check = await checkAccess("HeThong/HT_CAUHINHDV/Access");
    if (check) {
        Object.assign(formData, check.Data);
        Title.value = check.Title;
    }
    isReady.value = true;
    useHead({
        title: Title.value,
    });
}
onBeforeMount(() => {
    AccessData();
});
watch(isReady, (ready) => {
    if (ready) {
        nextTick(() => {
            const instance = childForm.value?.formInstance;
            if (instance) {

            } else {
                console.warn('Grid instance vẫn chưa có sau isReady')
            }
        })

    }
});
const formOption = {
    colCount: 1,
    labelLocation: 'left',
}
const userFormConfig = [
    {
        it: 'group',
        c: 'Thông tin chung',
        cc: 1,
        its: [
            { df: 'DONVI', lt: 'Tên đơn vị in trên phiếu', edml: 255 },
            { df: 'COQUAN', lt: 'Tên cơ quan cấp trên in trên phiếu', edml: 255 },
            { df: 'THUTRUONG', lt: 'Thủ trưởng đơn vị', edml: 255 },
            { df: 'THUTRUONGCV', lt: 'Chức vụ thủ trưởng', edml: 255 },
            { df: 'NGUOILAP', lt: 'Người lập biểu', edml: 255 },
            { df: 'DIADANH', lt: 'Địa danh in trên phiếu', edml: 255 },
            {
                it: 'button', ha: 'left', bt: 'Cập nhật', bi: 'save', bus: true, bty: 'success',
                bo: function (e) {
                    PostData("HeThong/HT_CAUHINHDV/Save", formData).then((response) => {
                        showToast(ThongBao.CapNhatThanhCong, TypeToast.Success);
                        isLoading.value = false;
                    });
                }
            }
        ]
    }
]
</script>