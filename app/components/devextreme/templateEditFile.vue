<template>
  <div>
    <button v-if="ops.soluong > 0" @click="openUploadModal"
      class="px-4 py-2 border border-gray-400 rounded text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition">
      <DynamicIcon :name="'upload'" prefix="fas" /> Tải lên tệp tin...
    </button>
    <br/>
    <a href="#" class="div-lik" @click.prevent="openUploadModal" v-html="dsfile"></a>
  </div>
  <PopupFile v-if="showPopup" :visible="showPopup" :parm="ops" :onClose="closePopup" :showFooter="true"
    :title="'Quản lý tệp tin'" :width="800" />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DynamicIcon from "../Icons/DynamicIcon.vue";
import PopupFile from './PopupFile.vue';
import { GetData } from '@/composables/GlobalService';
const showPopup = ref(false);
const popupData = ref({});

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
      callbackUpload: function(e){},
      callback: function(e){}
    })
  },
  itemInfo: {
    type: Object,
    default: () => ({})
  },
  value: {
    type: [String, Number, Object],
    default: null
  }

})
const dsfile = ref('')

const fetchFiles = () => {
  try {
    GetData('HeThong/HT_TEP/List', {
      DOITUONG_ID: props.ops.doituongid,
      CHUCNANG: props.ops.chucnang,
      DOITUONG_LOAI: props.ops.doituongloai,
      TGROUP: props.ops.tgroup
    }).then((response) => {
      const files = response.Data || []

      if (props.ops.icon) {
        dsfile.value = files.length > 0 ? `<i class="fa fa-file"></i> ${files.length} Tệp tin` : ''
      } else {
        const groups = [...new Set(files.filter(f => f.TGROUP).map(f => f.TGROUP))]
        dsfile.value = ''

        if (groups.length > 1) {
          groups.forEach(g => {
            dsfile.value += `<strong>- ${g}</strong><br/>`
            files.filter(f => f.TGROUP === g).forEach(item => {
              dsfile.value += `<i class="fa fa-file"></i> ${item.TEN_TEP} <i class="idate">(${formatDate(item.NGAY_TAO)})</i><br/>`
            })
          })
        } else {
          files.forEach(item => {
            dsfile.value += `<i class="fa fa-file"></i> ${item.TEN_TEP} <i class="idate">(${formatDate(item.NGAY_TAO)})</i><br/>`
          })
        }
      }
    });


  } catch (error) {
    console.error('Lỗi khi tải danh sách tệp:', error)
  }
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleString('vi-VN', { hour12: false })
}
const closePopup = () => {
  props.ops.callbackUpload();
  showPopup.value = false;
}
const openUploadModal = () => {
  showPopup.value = true;
}

onMounted(() => {
  fetchFiles()
})
</script>
