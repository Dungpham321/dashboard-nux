<template>
    <div class="content" v-if="isReady">
        <CustomLoading :visible="isLoading" />
        <BaseForm :formData="formData" :formItems="userFormConfig" :formOptions="formOption" ref="childForm" />
        <BaseDataGrid :grid-key="gridkey" :data-source="dataMain.data" :key-expr="'ID'" :cols="Columns"
            :url="'HeThong/HT_LICHSU'" :Title="''" :New="AccessRights.New" :Edit="AccessRights.Edit"
            :Delete="AccessRights.Delete" />
    </div>
</template>
<script setup>
definePageMeta({
    layout: "default",
    middleware: ['auth']
});
import BaseDataGrid from '~/components/devextreme/BaseDataGrid.vue';
import BaseForm from '~/components/devextreme/BaseForm.vue';
import CustomLoading from '~/components/devextreme/CustomLoading.vue';
import { ref, onMounted, onBeforeMount, nextTick, watch, createApp } from 'vue'
import { DataSource, DataSourceP } from '@/composables/GlobalService';
import { useHead } from 'nuxt/app'
const AccessRights = reactive({
    New: false,
    Edit: false,
    Delete: false,
    Title: ""
});
const isLoading = ref(false);
const isReady = ref(false);
//form
const tngay = new Date();
tngay.setMonth(tngay.getMonth() - 1);
const formData = reactive({ TuNgay: tngay,  DenNgay: new Date()});
const childForm = ref(null);
//grid
const gridkey = ref('lichsu');
const baseGridRef = useState('gridRef-' + gridkey.value);
//end

onBeforeMount(async () => {
    const check = await checkAccess("HeThong/HT_LICHSU/Access");
    if (check) {
        AccessRights.Title = check.Title;
    }
    isReady.value = true;
    useHead({
        title: AccessRights.Title,
    })
});
//form
const formOption = {
    colCount: 4,
    labelLocation: 'left',
}
const userFormConfig = [
    { df: 'TuNgay', lt: 'Từ ngày', rq: true, et: "dxDateBox", edf: "dd/MM/yyyy", eddf: "dd/MM/yyyy", },
    { df: 'DenNgay', lt: 'Đến ngày', rq: true, et: "dxDateBox", edf: 'dd/MM/yyyy', eddf: 'dd/MM/yyyy' },
    {
        it: 'button', ha: 'left', bt: 'Tìm kiếm', bi: 'save', bty: 'success', cp: 4,
        bo: function (e) {
            // isLoading.value = true;
            // PostData("HeThong/HT_CAUHINH/Save", formData).then((response) => {
            //     showToast(ThongBao.CapNhatThanhCong, TypeToast.Success);
            //     AccessData();
            //     isLoading.value = false;
            // });
        }
    }

]
//end
//grid
const dataMain = DataSource("HeThong/HT_LICHSU", ["ID"], ["ID", "NGUOIDUNG_ID", "NGAY_TAO", "THAO_TAC", "MA_TAC_DONG", "MO_TA"], ["NGAY_TAO DESC"]);
const dataNguoiDung = DataSourceP("DanhMuc/DM_HETHONG/HT_NGUOIDUNG", ['ID'], ["ID", "TEN_DANG_NHAP"], ["ID"]);
const Columns = [
    { df: 'NGUOIDUNG_ID', c: 'Người dùng', rq: true, lds: dataNguoiDung.data, lve: "ID", lde: "TEN_DANG_NHAP", w: 150 },
    { df: "NGAY_TAO", c: "Ngày tạo", dt: 'date', f: 'dd/MM/y HH:mm', w: 130, },
    { df: "THAO_TAC", c: "Thao tác", w: 150 },
    { df: "MO_TA", c: "Mô tả" }
]
//end
</script>