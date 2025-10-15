<template>
    <div v-if="isReady">
        <BaseDataGrid :grid-key="gridkey" :data-source="dataSource.data" :key-expr="'ID'" :cols="Columns"
            :url="'BaoCao/BC_BAOCAO'" :Title="AccessRights.Title" :New="AccessRights.New" :Edit="AccessRights.Edit"
            :Delete="AccessRights.Delete" :height="600" :Copy="AccessRights.Copy" ref="childRef" />
        <DesignBaoCao v-show="showPopup" :visible="showPopup" :items="data" :onClose="closePopup" />
    </div>
</template>
<script setup>
definePageMeta({
    layout: "default",
    middleware: ['auth']
});
import { ref, onBeforeMount, nextTick, watch, h, render } from 'vue'
import BaseDataGrid from '@/components/devextreme/BaseDataGrid.vue';
import { DataSource } from '@/composables/GlobalService';
import DesignBaoCao from '~/components/devextreme/DesignBaoCao.vue';
import { useHead } from 'nuxt/app'
import { dsTrangThaiBC, dsKhoGiay } from '~/components/enums/TrangThai';
import { DxCheckBox } from "devextreme-vue/check-box";
const isReady = ref(false);
const showPopup = ref(false);
const childRef = ref(null);
const AccessRights = reactive({
    New: false,
    Edit: false,
    Delete: false,
    Copy: true,
    Title: ""
});
let data = {};
const listOp = [
    { i: "ID", t: "ID" },
    { i: "THANG", t: "Tháng báo cáo" },
    { i: "NAM", t: "Năm báo cáo" },
    { i: "KHOGIAY", t: "Khổ giấy" },
    { i: "NHOMDV", t: "Nhóm đơn vị" },
    { i: "TU_NGAY", t: "Từ ngày" },
    { i: "DEN_NGAY", t: "Đến ngày" },
    { i: "TRANG_THAI", t: "Trạng thái" },
    { i: "TINH_TRANG", t: "Tình trạng" },
];
const gridkey = ref('maubaocao');
const dataSource = DataSource("BaoCao/BC_BAOCAO", ["ID"], ["ID", "MA", "TEN", "THAM_SO", "HAM_THUC_HIEN", "BANG_DU_LIEU", "TRANG_THAI", "TEN_FILE", "SAP_XEP", "DIEU_KIEN_NHOM", "GHI_CHU", "KHOGIAY", "NHOMBC"], ["SAP_XEP"]);
const Columns = [
    { df: "MA", c: "Mã báo cáo", w: 120, ml: 50, cp: 2, rq: true },
    { df: "TEN", c: "Tên báo cáo", rq: true, ml: 1000, cp: 2 },
    { df: "NHOMBC", c: "Nhóm báo cáo", w: 120, cp: 2 },
    { df: "GHI_CHU", c: "Ghi chú", w: 120, cp: 2 },
    {
        df: "THAM_SO", c: "Tham số", w: 120, cp: 2, ect: (container, cellInfo) => {
            const nuxtApp = useNuxtApp();
            render(null, container);
            const value = ref(cellInfo.value || "");
            const toggle = (key, checked) => {
                let val = value.value;
                if (checked) val += "," + key + ",";
                else val = val.replace("," + key + ",", "");
                value.value = val;
                cellInfo.setValue(val);
            };
            const app = h("div",
                { class: "flex flex-row flex-wrap gap-2 items-center" },
                listOp.map((v) =>
                    h(DxCheckBox, {
                        text: v.t,
                        value: value.value.includes("," + v.i + ","),
                        onValueChanged: (e) => toggle(v.i, e.value),
                    })
                ));
            app.appContext = nuxtApp.vueApp._context
            render(app, container)
        }
    },
    { df: "HAM_THUC_HIEN", c: "Hàm thực hiện", rq: true, w: 120 },
    { df: "BANG_DU_LIEU", c: "Bảng tạm", rq: true, w: 100, v: false, fv: true },
    { df: "DIEU_KIEN_NHOM", c: "Điều kiện nhóm", v: false, fv: true },
    { df: "TEN_FILE", c: "Tên file báo cáo", v: false, fv: true },
    { df: "SAP_XEP", c: "Sắp xếp", dt: "number", w: 80 },
    { df: "TRANG_THAI", c: "Trạng thái", lds: dsTrangThaiBC, lve: "ID", lde: "TEN", w: 100 },
    {
        df: "KHOGIAY", c: "Khổ giấy", w: 110, cp: 2, v: false, fv: true, ect: (container, cellInfo) => {
            const nuxtApp = useNuxtApp();
            render(null, container);
            const value = ref(cellInfo.value || "");
            const toggle = (id, checked) => {
                let v = value.value;
                if (checked) {
                    v += `,${id},`;
                } else {
                    v = v.replace(`,${id},`, "");
                }
                value.value = v;
                cellInfo.setValue(v);
            };
            const app = h(
                "div",
                { class: "flex flex-row flex-wrap gap-2 items-center" },
                dsKhoGiay.map((v) =>
                    h(DxCheckBox, {
                        text: v.TEN,
                        value: value.value.includes(`,${v.ID},`),
                        onValueChanged: (e) => toggle(v.ID, e.value),
                    })
                )
            );
            app.appContext = nuxtApp.vueApp._context;
            render(app, container)
        }
    },
    {
        c: "Cấu hình", ops: {
            type: 'buttons',
            buttons: [
                {
                    text: "Cấu hình",
                    icon: "fa fa-edit",
                    name: "config",
                    hint: "Cấu hình",
                    onClick(e) {
                        showPopup.value = true;
                        Object.assign(data, e.row.data);
                    }
                }
            ]
        }
    }
]
const closePopup = () => {
    showPopup.value = false;
}
onBeforeMount(async () => {
    const check = await checkAccess("BaoCao/BC_BAOCAO/Access");
    if (check) {
        AccessRights.New = check.New;
        AccessRights.Edit = check.Edit;
        AccessRights.Delete = check.Delete;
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
                instance.option("editing.form.colCount", 2);
                instance.option("editing.popup.width", 1000);
                instance.option("onInitNewRow", function (e) {
                    if (childRef.value.editMode == "copy") {
                        e.component.option("editing").popup.title = "Copy"
                        e.data = Object.assign({}, childRef.value.currentRow);
                        if (typeof e.data.ID !== 'undefined') e.data.ID = 0;
                        e.data.CAU_HINH = 'copy' + childRef.value.currentRow?.ID;
                    } else {
                        e.data.SAP_XEP = 0;
                        e.data.TRANG_THAI = 2;
                    }
                })
            } else {
                console.warn('⚠️ Grid instance vẫn chưa có sau isReady')
            }
        })

    }
});
</script>