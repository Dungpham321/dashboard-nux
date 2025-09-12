<template>
  <div class="widget-container">
    <div class="dsFile" v-show="dsTep.length > 0">
      <div class="content-file relative w-full h-full p-2" v-for="(file, index) in dsTep" :key="file.ID || index">
        <div class="icon absolute top-2 left-2 text-error-400 text-xl">
          <img :src="'/images/' + getIconFile(file.KIEU_TEP)" />
        </div>
        <div class="title-file ml-10 space-y-1 text-xs overflow-hidden text-ellipsis">
          <p class="ten-file font-semibold break-words">{{ file.TEN_TEP }}</p>
          <p class="size text-gray-500 truncate">{{ formatFileSize(file.KICH_THUOC) }} - {{ file.NGUOITAO }}</p>
          <p class="ngayupload text-gray-500 truncate">{{ formatDate(file.NGAY_TAO) }}</p>
        </div>
        <div class="btn-file absolute bottom-2 right-12 flex items-center justify-center">
          <div class="btn-download bg-gray-800 w-[30px] h-[30px] flex items-center justify-center text-white rounded">
            <a href="#" class="hover:text-blue-600" @click="onDownload(file.ID)">
              <i class="fa-solid fa-download "></i>
            </a>
          </div>
          <div class="btn-xoa bg-gray-800 ml-1.5 w-[30px] h-[30px] flex items-center justify-center text-white rounded">
            <a href="#" class="hover:text-blue-600" @click="onDelete(file.ID)">
              <i class="fa-solid fa-xmark"></i>
            </a>
          </div>
          <div class="btn-sua bg-gray-800 ml-1.5 w-[30px] h-[30px] flex items-center justify-center text-white rounded">
            <a href="#" class="hover:text-blue-600" @click="onEdit(file.ID)">
              <i class="fa-solid fa-pen"></i>
            </a>
          </div>
        </div>
      </div>
    </div>

    <div id="dropzone-external" class="flex-box" :class="{ 'dropzone-active': isDropZoneActive }" v-show="soconlai > 0">
      <div class="content-file flex items-center justify-center w-full h-full p-2">
        <div class="icon text-gray-600 text-5xl">
          <i class="fa-solid fa-plus "></i>
        </div>
      </div>
      <!-- <img id="dropzone-image" :src="imageSource" v-if="imageSource" alt="Uploaded image" width="100%" height="100%" />
      <div id="dropzone-text" class="flex-box" v-if="textVisible">
        <span>Kéo thả file vào đây</span>
        <span>…hoặc nhấn chọn.</span>
      </div> -->
      <DxProgressBar id="upload-progress" :min="0" :max="100" width="30%" :show-status="false"
        :visible="progressVisible" :value="progressValue" />
    </div>
    <DxFileUploader ref="uploaderRef" id="file-uploader" dialog-trigger="#dropzone-external"
      drop-zone="#dropzone-external" :multiple="ops.multiple" :accept="ops.fileExt" :upload-headers="headerAuth"
      upload-mode="instantly" :upload-url="urlUpload" :visible="false" @uploaded="onUploaded" @progress="onProgress"
      @upload-started="onUploadStarted" />
    <CustomLoading :visible="isLoading" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { DxFileUploader, type DxFileUploaderTypes } from 'devextreme-vue/file-uploader'
import { DxProgressBar } from 'devextreme-vue/progress-bar'
import { PostData, GetData, deleteData } from '@/composables/GlobalService';
import { useFileUtils, useDateUtils } from '../utils/Base64';
import CustomLoading from './CustomLoading.vue';
import { confirm } from 'devextreme/ui/dialog';
import type DxFileUploaderComponent from 'devextreme-vue/file-uploader'

const { formatFileSize } = useFileUtils();
const { formatDate } = useDateUtils();

const props = defineProps({
  ops: {
    type: Object,
    default: () => ({
      tgroup: null,
      doituongid: 0,
      chucnang: '',
      doituongloai: '',
      soluong: 0,
      fileExt: '',
      icon: false,
      download: true,
      delete: true,
      multiple: false,
      kyso: false,
      callbackUpload: null,
      callback: null
    })
  }
});
const isDropZoneActive = ref(false)
const textVisible = ref(true)
const progressVisible = ref(false)
const progressValue = ref(0)
const isLoading = ref(false);

const token = useCookie('token');
const headerAuth = {
  Authorization: "Bearer " + token.value
}
const config = useRuntimeConfig();
const apiUrl = config.public.apiBase;
const Folder = "\\Upload\\";
const urlUpload = apiUrl + 'HeThong/HT_TEP/Upload/' + encodeURIComponent(Folder);
const dsTep = ref<any[]>([]);
const soconlai = ref(100);
const uploaderRef = ref<InstanceType<typeof DxFileUploaderComponent> | null>(null)

function onUploaded({ file, request }: DxFileUploaderTypes.UploadedEvent) {
  textVisible.value = false
  progressVisible.value = false
  progressValue.value = 0
  const data = JSON.parse(request.response);
  let upData = {
    TEP_ID: data.Data.ID,
    DOITUONG_ID: props.ops.doituongid,
    CHUCNANG: props.ops.chucnang,
    DOITUONG_LOAI: props.ops.doituongloai,
    TGROUP: props.ops.tgroup
  }
  //Call api
  PostData("HeThong/HT_TEP/Uploaded", upData).then((reponse: any) => {
    LoadData();
  });
}

function onProgress(e: DxFileUploaderTypes.ProgressEvent) {
  progressValue.value = (e.bytesLoaded / e.bytesTotal) * 100
}

function onUploadStarted(e: DxFileUploaderTypes.UploadStartedEvent) {
  progressVisible.value = true
}
const getIconFile = (fex?: string): string => {
  const ext = fex?.toLowerCase?.() || '';
  if (['.png', '.jpg', '.jpeg', '.gif'].includes(ext)) {
    return 'icon_1_image_x16.png';
  } else if (['.xlsx', '.xls'].includes(ext)) {
    return 'icon_1_excel_x16.png';
  } else if (['.docx', '.doc', '.txt', '.rtf'].includes(ext)) {
    return 'icon_1_word_x16.png';
  } else if (['.pdf'].includes(ext)) {
    return 'icon_3_pdf_x16.png';
  } else {
    return 'documents.png';
  }
};

function onDownload(e: any) {
  isLoading.value = true;
  GetData("HeThong/HT_TEP/Download", { ID: e }).then((response: any) => {
    const a = document.createElement('a')
    a.href = response.Data
    a.download = response.Msg
    a.click()
    isLoading.value = false;
  }).catch((error) => {
    alert('Lỗi khi tải file');
    isLoading.value = false
  })
}
function onDelete(e: any) {
  const dialog = confirm(`Xác nhận xóa file?`, 'Thông báo');
  dialog.then((dialogResult: any) => {
    if (dialogResult) {
      deleteData("HeThong/HT_TEP/Delete", e, '/' + props.ops.doituongid + '/' + props.ops.chucnang + '/' + props.ops.doituongloai).then((response: any) => {
        LoadData(true);
      });
    }
  });

}
function onEdit(e: any) {
  props.ops.callbackUpload();
}
function LoadData(hideLoading = false) {
  isLoading.value = hideLoading;
  GetData("HeThong/HT_TEP/ListInfo", {
    DOITUONG_ID: props.ops.doituongid,
    CHUCNANG: props.ops.chucnang,
    DOITUONG_LOAI: props.ops.doituongloai
  }).then((respone: any) => {
    dsTep.value = respone.Data;
    let soluong = props.ops.soluong;
    if (soluong == 0) soluong = 100;
    soconlai.value = soluong - dsTep.value.length;
    isLoading.value = false;
  });
}
onMounted(() => {
  LoadData();
});
</script>

<style scoped>
.dsFile {
  width: 200px;
  height: 150px;
  background-color: rgb(183 183 183 / 10%);
  border-width: 2px;
  border-style: dashed;
  /* padding: 10px; */
  border-color: var(--dx-color-border);
  margin: 5px;
}

#dropzone-external {
  width: 200px;
  height: 150px;
  background-color: rgb(183 183 183 / 10%);
  border-width: 2px;
  border-style: dashed;
  /* padding: 10px; */
  border-color: var(--dx-color-border);
  margin: 5px;
}

#dropzone-external>* {
  pointer-events: none;
}

#dropzone-external.dropzone-active {
  border-style: solid;
  border-color: var(--dx-color-primary);
}

.widget-container {
  display: flex;
}

.widget-container>span {
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 16px;

}

#dropzone-image {
  width: 100%;
  height: 100%;
}

#dropzone-text>span {
  font-weight: 100;
  opacity: 0.5;
}

#upload-progress {
  display: flex;
  margin-top: 10px;
}

.flex-box {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
</style>