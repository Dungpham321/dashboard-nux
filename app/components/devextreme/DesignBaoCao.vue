<template id="layout-container">
    <DxPopup :visible="visible" :title="title" :width="width" :height="height" :show-close-button="showCloseButton"
        :hide-on-outside-click="hideOnOutsideClick" :full-screen="true" drag-enabled @hiding="onClose" > 
        <CustomLoading :visible="isLoading" :container="'#layout-container'" />
        <DxScrollView :height="'100%'" :width= "'100%'", :direction="'both'">
            <div class="popup-content">
                <div id="designerContent"></div>
            </div>
        </DxScrollView>
    </DxPopup>
</template>
<script setup>
import { ref, watch } from 'vue'
import DxPopup from 'devextreme-vue/popup'
import CustomLoading from './CustomLoading.vue'
import { GetData, PostData } from '@/composables/GlobalService'
import { DxScrollView } from 'devextreme-vue/scroll-view';
const isLoading = ref(false);
let Stimulsoft = null;
const props = defineProps({
    visible: Boolean,
    title: { type: String, default: 'Thiết kế báo cáo' },
    width: { type: Number, default: 600 },
    height: { type: Number, default: 500 },
    onClose: Function,
    showCloseButton: { type: Boolean, default: true },
    hideOnOutsideClick: { type: Boolean, default: true },
    showFooter: { type: Boolean, default: false },
    onConfirm: Function,
    confirmText: { type: String, default: 'Đồng ý' },
    cancelText: { type: String, default: 'Hủy' },
    items: Object
})
const createDesigner = () => {
    if (Stimulsoft == null) {
        if (process.client) {
            Stimulsoft = window.Stimulsoft;
            createDesigner();
        }
        return false;
    }
    GetData("BaoCao/BC_BAOCAO/GetData", { ID: props.items.ID }).then((response) => {
        console.log(response);
        let report = new Stimulsoft.Report.StiReport();
        if (response.Data != null) report.load(JSON.parse(response.Data));
        let options = new Stimulsoft.Designer.StiDesignerOptions();
        options.toolbar.showFileMenuSaveAs = false;
        options.appearance.showSaveDialog = false;
        let designer = new Stimulsoft.Designer.StiDesigner(options, "StiDesigner", false);
        designer.onExit = function (e) {
            this.visible = false;
        };
        designer.onSaveReport = function (e) {
            e.report.reportName = props.items.TEN;
            e.report.reportFile = props.items.TEN_FILE_BC;
            e.report.reportAlias = props.items.MA;
            e.report.reportAuthor = 'GDT';
            e.report.reportDescription = props.items.TEN;
            var json = e.report.saveToJsonString();
            PostData("BaoCao/BC_BAOCAO/Design", { ID: props.items.ID, config: json }).then(function (response) {
                alert('Cập nhật thành công!');
            }, function (response) { console.log(response) });
            return false;
        };
        designer.renderHtml("designerContent");
        designer.report = report;
        isLoading.value = false;
    });

}
watch(() => props.visible, async (val) => {
    if (val) {
        isLoading.value = true;
        createDesigner();
    } 
});

</script>