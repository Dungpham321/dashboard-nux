<template>
    <div v-if="isReady">
        <BaseDataGrid :grid-key="gridkey" :data-source="dataSource.data" :key-expr="'ID'" :cols="Columns"
            :url="'HETHONG/HT_THONGBAO'" :Title="AccessRights.Title" :New="AccessRights.New" :Edit="AccessRights.Edit"
            :Delete="AccessRights.Delete" :height="600" :toolbars="toolbarItem" />
    </div>
</template>
<script setup>
definePageMeta({
    layout: "default",
    middleware: ['auth']
});
import { ref, onMounted, onBeforeMount, nextTick, watch, createApp, h } from 'vue'
import BaseDataGrid from '@/components/devextreme/BaseDataGrid.vue';
import { DataSource, DataSourceP, useToolbarButton, useToast} from '@/composables/GlobalService';
import { dsTrangThai } from '~/components/enums/TrangThai';
import TinymceEditor from '~/components/lib/TinymceEditor.vue';
import { confirm } from 'devextreme/ui/dialog';
import { useHead } from 'nuxt/app'
import { ThongBao, TypeToast } from '~/components/enums/ThongBao';

const FNOI_DUNG = ref('');
const isReady = ref(false);
const AccessRights = reactive({
    New: false,
    Edit: false,
    Delete: false,
    HuyDuyet: false,
    Duyet: false,
    Title: ""
});
const gridkey = ref('thongbao');
const dataSource = DataSource("HETHONG/HT_THONGBAO", ["ID"], ["ID", "TIEU_DE", "NOI_DUNG", "NGAY_GUI", "NGAY_TAO", "NGUOIDUNG_ID", "TRANG_THAI"], ["NGAY_TAO"], {
    bi: function (values) {
        values.NOI_DUNG = FNOI_DUNG.value;
    },
    bu: function (key, values) {
        values.NOI_DUNG = FNOI_DUNG.value;
    }
});
const dataNguoiDung = DataSourceP("DanhMuc/DM_HETHONG/HT_NGUOIDUNG", ["ID"], ["ID", "TEN_DAY_DU", "EMAIL"], ["ID"]);

const Columns = [
    { df: "TIEU_DE", c: "Tên thông báo", rq: true },
    { df: "NGAY_GUI", c: "Ngày gửi", dt: 'datetime', f: 'dd/MM/yyyy HH:mm', ef: 'dd/MM/yyyy HH:mm', edf: 'dd/MM/yyyy HH:mm', w: 120 },
    { df: "NGAY_TAO", c: "Ngày tạo", dt: 'date', f: 'dd/MM/y', ef: 'dd/MM/y', edf: 'dd/MM/y', fv: false, w: 120 },
    { df: "NGUOIDUNG_ID", c: "Người tạo", lds: dataNguoiDung.data, lde: "TEN_DAY_DU", lve: "ID", fv: false, w: 120 },
    { df: "TRANG_THAI", c: "Hiển thị", rq: true, cp: 2, lds: dsTrangThai, fv: false, w: 120 },
    {
        df: "NOI_DUNG", c: "Nội dung", cp: 2, v: false, ops: {
            editCellTemplate: (container, cellInfo) => {
                FNOI_DUNG.value = cellInfo.value;
                if (!cellInfo.value) {
                    cellInfo.setValue("nội dung");
                }
                const vnode = h(TinymceEditor, {
                    modelValue: cellInfo.value,
                    "onUpdate:modelValue": (val) => {
                        FNOI_DUNG.value = val;
                        cellInfo.setValue(val);
                    },
                });
                const app = createApp({ render: () => vnode });
                app.mount(container);

            }
        }
    },
]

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
const { showToast } = useToast();
//update trang thái
const PostTrangThai = async (trangthai) => {
    const instance = baseGridRef.value?.instance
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