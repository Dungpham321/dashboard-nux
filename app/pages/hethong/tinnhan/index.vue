<template>
    <div v-if="isReady">
        <BaseDataGrid :grid-key="gridkey" :data-source="dataSource.data" :key-expr="'ID'" :cols="Columns"
            :url="'HeThong/HT_TINNHAN'" :Title="AccessRights.Title" :New="AccessRights.New" :Edit="AccessRights.Edit"
            :Delete="AccessRights.Delete" :height="600" :toolbars="toolbarItem" />
    </div>
</template>
<script setup>
definePageMeta({
    layout: "default",
    middleware: ['auth'],
});
import { ref, onMounted, onBeforeMount, nextTick, watch, createApp, h } from 'vue'
import BaseDataGrid from '@/components/devextreme/BaseDataGrid.vue';
import { DataSource, DataSourceP, useToolbarButton } from '@/composables/GlobalService';
import { dsTrangThai, dsGuiDien } from '~/components/enums/TrangThai';
import TinymceEditor from '~/components/lib/TinymceEditor.vue';
import { confirm } from 'devextreme/ui/dialog';
import { varVaiTro } from '~/components/enums/ThongBao';
import { useHead } from 'nuxt/app'

const FNOI_DUNG = ref('');
const isReady = ref(false);
const AccessRights = reactive({
    New: false,
    Edit: false,
    Delete: false,
    HuyDuyet: false,
    Duyet: false,
    VAI_TRO: null,
    Title: ""
});
const gridkey = ref('tinnhan');
const dataSource = DataSource("HeThong/HT_TINNHAN", ["ID"],
    ["ID", "TIEU_DE", "LOAI_TIN", "NGAY_TAO", "NGUOITAO_ID", "NGUOITAO", "TRANG_THAI", "TINNHAN_ND_ID", "NGUOINHAN_ID"], ["NGAY_TAO DESC"], {
    bi: function (values) {
        values.NOI_DUNG = FNOI_DUNG.value;
    },
    bu: function (key, values) {
        values.NOI_DUNG = FNOI_DUNG.value;
    }
});
const dataNguoiDung = DataSourceP("HeThong/HT_TINNHAN/HT_NGUOIDUNG", ["ID"], ["ID", "TEN_DANG_NHAP"], ["ID"], {
    ulo: function () { return { PHANLOAI: 2 } }
});
const dataNhomQuyen = DataSourceP("DanhMuc/DM_HETHONG/NHOMQUYEN", ["ID"], ["ID", "TEN"], ["ID"]);
const Columns = [];
const toolbarItem = ref([]);
const { addToolbarButton } = useToolbarButton(toolbarItem);

onBeforeMount(async () => {
    const check = await checkAccess("HETHONG/HT_THONGBAO/Access");
    if (check) {
        AccessRights.New = check.New;
        AccessRights.Edit = check.Edit;
        AccessRights.Delete = check.Delete;
        AccessRights.Title = check.Title;
        AccessRights.Duyet = check.Duyet;
        AccessRights.HuyDuyet = check.HuyDuyet;
        AccessRights.VAI_TRO = check.VAI_TRO;
    }
    if (AccessRights.HuyDuyet) {
        addToolbarButton({
            text: "Hủy duyệt", icon: "clear", type: "danger",
            onClick: () => {
                PostTrangThai(4);
            }
        });
    }
    if (AccessRights.Duyet) {
        addToolbarButton({
            text: "Duyệt", icon: "check", type: "default",
            onClick: () => {
                PostTrangThai(2);
            }
        });
    }
    isReady.value = true;
    useHead({
        title: AccessRights.Title,
    })
    if (AccessRights.VAI_TRO >= varVaiTro.quantridonvi ) dsGuiDien = dsGuiDien.filter(f => f.ID != 1);
    Columns.push({ df: 'GUI_DEN', c: "Gửi đến", fv: true, v: false, lds: dsGuiDien, cp: 2, rq: true, ficc:'group-radio-vertical'});
    // Columns.push({ df: 'TEN', c: "Tên", rq: true, vi: 2, fvi: 2 });
    // Columns.push({ df: 'TEN', c: "Tên", rq: true, vi: 2, fvi: 2 });
    // Columns.push({ df: 'TEN', c: "Tên", rq: true, vi: 2, fvi: 2 });
    // Columns.push({ df: 'TEN', c: "Tên", rq: true, vi: 2, fvi: 2 });
    // Columns.push({ df: 'TEN', c: "Tên", rq: true, vi: 2, fvi: 2 });
    // Columns.push({ df: 'TEN', c: "Tên", rq: true, vi: 2, fvi: 2 });
    // Columns.push({ df: 'TEN', c: "Tên", rq: true, vi: 2, fvi: 2 });
    // Columns.push({ df: 'TEN', c: "Tên", rq: true, vi: 2, fvi: 2 });
    // Columns.push({ df: 'TEN', c: "Tên", rq: true, vi: 2, fvi: 2 });
    // Columns.push({ df: 'TEN', c: "Tên", rq: true, vi: 2, fvi: 2 });
});
const baseGridRef = useState('gridRef-' + gridkey.value);
watch(isReady, (ready) => {
    if (ready) {
        nextTick(() => {
            const instance = baseGridRef.value?.instance
            if (instance) {
                instance.option("editing.form.colCount", 1);
                instance.option("editing.popup.width", 1000);
            } else {
                console.warn('⚠️ Grid instance vẫn chưa có sau isReady')
            }
        })

    }
})
//update trang thái
const PostTrangThai = async (trangthai) => {
    const instance = gridRef.value?.instance
    const itemsSelected = instance.getSelectedRowsData();
    if (itemsSelected.length) {
        const actionText = trangthai === 2 ? 'Duyệt' : 'Từ chối';
        const dialog = confirm(`Bạn có chắc chắn muốn ${actionText}?`, 'Xác nhận');
        dialog.then(async (dialogResult) => {
            if (dialogResult) {
                await PostData('HETHONG/HT_THONGBAO/TrangThai', { trangthai, items: JSON.stringify(itemsSelected.map(item => item.ID)) }).then((response) => {
                    showToast(ThongBao.CapNhatThanhCong, TypeToast.Success);
                    instance.deselectAll();
                    instance.refresh();
                });

            }
        });

    } else {

    }


}
</script>