<template>
    <div v-if="isReady">
        <BaseDataGrid :grid-key="gridkey" :data-source="dataSource.data" :key-expr="'ID'" :cols="Columns"
            :url="'BaoCao/BC_TONGHOP'" :Title="AccessRights.Title" :New="AccessRights.New" :Edit="AccessRights.Edit"
            :Delete="AccessRights.Delete" :height="600" :Copy="AccessRights.Copy" ref="childRef"
            :selectionMode="AccessRights.selectionMode" />
    </div>
</template>
<script setup>
definePageMeta({
    layout: "default",
    middleware: ['auth']
});
import { ref, onBeforeMount, nextTick, watch, h, render } from 'vue'
import BaseDataGrid from '@/components/devextreme/BaseDataGrid.vue';
import { DataSource, colSTT } from '@/composables/GlobalService';
import { useHead } from 'nuxt/app';
const isReady = ref(false);
const showPopup = ref(false);
const childRef = ref(null);
const AccessRights = reactive({
    New: false,
    Edit: false,
    Delete: false,
    selectionMode: "none",
    Title: ""
});
const gridkey = ref('baocaotonghop');
const dataSource = DataSource("BaoCao/BC_TONGHOP", ["ID"], ["ID", "MA", "TEN", "THAM_SO", "KHOGIAY", "NHOMBC"], ["NHOMBC", "SAP_XEP"]);
const Columns = [
    colSTT(),
    { df: "TEN", c: "Tên báo cáo" },
    { df: "NHOMBC", c: "Nhóm báo cáo", v: false },
    {
        c: "Thao tác", ops: {
            type: 'buttons',
            buttons: [
                {
                    text: "Xem báo cáo",
                    icon: "fa fa-eye",
                    template: (Element, cellInfo) => {
                        const nuxtApp = useNuxtApp();
                        render(null, Element);
                        const app = h(
                            "a",
                            { class: "div-link flex items-center gap-1 no-underline" },
                            [
                                h("i", { class: "fa fa-eye" }),
                                " Xem báo cáo"
                            ]
                        );
                        app.appContext = nuxtApp.vueApp._context;
                        render(app, Element)
                    },
                    hint: "Xem báo cáo",
                    onClick(e) {
                        console.log(e);
                    }
                }
            ]
        }
    },

]

const closePopup = () => {
    showPopup.value = false;
}
onBeforeMount(async () => {
    const check = await checkAccess("BaoCao/BC_TONGHOP/Access");
    if (check) {
        AccessRights.Title = check.Title;
    }
    isReady.value = true;
    useHead({
        title: AccessRights.Title,
    })
});
const baseGridRef = useState('gridRef-' + gridkey.value);
watch(isReady, (ready) => {
    if (ready) {
        nextTick(() => {
            const instance = baseGridRef.value?.instance
            if (instance) {

            } else {
                console.warn('⚠️ Grid instance vẫn chưa có sau isReady')
            }
        })

    }
});
</script>