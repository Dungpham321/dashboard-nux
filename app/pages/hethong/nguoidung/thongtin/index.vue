<template>
    <CustomLoading :visible="isLoading" />
    <div class="Title_content text-[22px] mb-1.5" v-if="Title != ''">
        <h4>{{ Title }}</h4>
    </div>
    <div class="flex w-full justify-between">
        <div class="formTT w-[60%]">
            <BaseForm v-if="isReady" :formData="formData" :formItems="userFormConfig" :formOptions="formOption"
                :Title="''" ref="childForm">
            </BaseForm>
        </div>
        <div class="formMK w-[40%] ml-5">
            <BaseForm v-if="isReady" :formData="formData" :formItems="userFormConfigMK" :formOptions="formOption"
                :Title="''" ref="childForm1" />
        </div>
    </div>

</template>
<script setup>
definePageMeta({
    layout: "default",
    middleware: ['auth']
});
import BaseForm from '@/components/devextreme/BaseForm.vue'
import CustomLoading from '~/components/devextreme/CustomLoading.vue';
import { PostData, useToast, PutData, GetData } from '@/composables/GlobalService';
import { ref, onBeforeMount } from 'vue'
import { ThongBao, TypeToast } from '~/components/enums/ThongBao';
import { updateUserFields } from '~/components/utils/Base64';
import { useHead } from 'nuxt/app'

const isLoading = ref(false);
const isReady = ref(false);
const formData = reactive({});
const { showToast } = useToast();
const Title = ref(null);
const childForm = ref(null);
const childForm1 = ref(null);

const AccessData = async () => {
    const check = await checkAccess("HeThong/HT_NGUOIDUNG/AccessEdit");
    if (check) {
        Object.assign(formData, check.Data, { MatKhauCu: '', MatKhauMoi: '', NhapLaiMatKhau: '' });
        Title.value = "Thông tin tài khoản";
    }
    isReady.value = true;
    useHead({
        title: Title.value,
    })

}
onBeforeMount(() => {
    AccessData();
});
watch(isReady, (ready) => {
    if (ready) {
        nextTick(() => {
            const instance = childForm.value?.formInstance;
            const instance1 = childForm1.value?.formInstance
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
            {
                df: 'TEN_DAY_DU', lt: 'Tên đầy đủ', edml: 255, rq: true,
                vr: [{
                    type: 'stringLength',
                    min: 2,
                    message: 'Tên đầy đủ tối thiểu 2 ký tự'
                }]

            },
            {
                df: 'DIEN_THOAI', lt: 'Điện thoại', rq: true,
                vr: [{
                    type: 'pattern',
                    pattern: /^(0?)(3[2-9]|5[6|8|9]|7[0|6-9]|8[0-6|8|9]|9[0-4|6-9])[0-9]{7}$/,
                    message: 'Điện thoại không phù hợp',
                }]

            },
            {
                df: 'EMAIL', lt: 'Email', edml: 100, rq: true,
                vr: [
                    {
                        type: 'email',
                        pattern: /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
                        message: 'Email không phù hợp',
                    },
                ]
            },
            { df: 'MO_TA', lt: 'Mô tả', edml: 255 },
            {
                it: 'button', ha: 'right', bt: 'Cập nhật', bi: 'save', bus: true, bty: 'success',
                bo: function (e) {
                    var result = e.validationGroup.validate();
                    if (result.isValid) {
                        isLoading.value = true;
                        PutData("HeThong/HT_NGUOIDUNG", "Edit", formData).then((response) => {
                            showToast(ThongBao.CapNhatThanhCong, TypeToast.Success);
                            const user = useCookie('user');
                            updateUserFields(user.value, formData);
                            user.value = user.value;
                            isLoading.value = false
                        })
                    }
                }
            }
        ]
    }
]
//
const userFormConfigMK = [
    {
        it: 'group',
        c: 'Thay đổi mật khẩu',
        cc: 1,
        its: [
            {
                df: 'MatKhauCu', lt: 'Mật khẩu hiện tại', edmo: "password", rq: true,
                vr: [
                    {
                        type: "async",
                        message: "Mật khẩu cũ không chính xác",
                        validationCallback: function (e) {
                            return new Promise((resolve) => {
                                GetData('HeThong/HT_NGUOIDUNG/CheckOldPass', { MAT_KHAU: e.value }).then((res) => {
                                    resolve(res?.Data?.check === true);
                                }).catch(() => resolve(false));
                            });
                        }
                    }
                ]
            },
            { df: 'MatKhauMoi', lt: 'Mật khẩu mới', edmo: "password", rq: true },
            {
                df: 'NhapLaiMatKhau', lt: 'Nhập lại mật khẩu mới', edmo: 'password', rq: true,
                vr: [
                    {
                        type: "compare",
                        message: "Nhập lại mật khẩu không chính xác",
                        comparisonTarget: function () {
                            return formData.MatKhauMoi;
                        }
                    }
                ]
            },
            {
                it: 'button', ha: 'right', bt: 'Thay đổi', bi: 'save', bus: true, bty: 'success',
                bo: function (e) {
                    var result = e.validationGroup.validate();
                    if (result.isValid) {
                        isLoading.value = true;
                        PutData("HeThong/HT_NGUOIDUNG", "Pass", formData).then((response) => {
                            showToast("Thay đổi mật khẩu thành công", TypeToast.Success);
                            formData.MatKhauCu = "";
                            formData.MatKhauMoi = "";
                            formData.NhapLaiMatKhau = "";
                            const instance = childForm1.value?.formInstance
                            instance.repaint();
                            isLoading.value = false;
                        });
                    }

                }
            }
        ]
    }
]
</script>