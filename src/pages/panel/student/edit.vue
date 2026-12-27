<template>
  <div class="student-edit-page">
    <!-- وضعیت در حال بارگذاری -->
    <div
      v-if="loading"
      class="column items-center justify-center q-pa-xl text-grey-7">
      <q-spinner-dots
        color="primary"
        size="48px" />
      <div class="text-caption q-mt-md">در حال بارگذاری پرونده دانش‌آموز...</div>
    </div>

    <template v-else>
      <!-- عنوان صفحه و دکمه بازگشت -->
      <div class="row items-center justify-between q-mb-md">
        <div class="col">
          <div class="row items-center q-gutter-x-sm">
            <q-icon
              name="edit_note"
              color="primary"
              size="28px" />
            <div class="text-h6 text-weight-bold text-blue-grey-10">
              ویرایش دانش‌آموز
              <span
                v-if="studentData"
                class="text-subtitle1 text-grey-7 text-weight-regular">
                — {{ studentData.first_name }} {{ studentData.last_name }}
              </span>
            </div>
          </div>
        </div>

        <div class="col-auto">
          <q-btn
            outline
            color="blue-grey-8"
            icon="arrow_back"
            label="بازگشت"
            @click="goBack" />
        </div>
      </div>

      <!-- بخش اصلی: فرم کاستوم اطلاعات دانش‌آموز + کادر کاستوم تغییر کلمه عبور -->
      <div class="row q-col-gutter-md q-mb-md">
        <!-- کارت اطلاعات دانش‌آموز -->
        <div class="col-12 col-lg-8">
          <q-card
            flat
            bordered
            class="rounded-borders styled-card styled-card--primary">
            <q-card-section class="bg-blue-grey-1 q-py-sm">
              <div class="row items-center justify-between">
                <div class="row items-center q-gutter-x-sm">
                  <q-avatar
                    size="28px"
                    color="primary"
                    text-color="white"
                    icon="badge" />
                  <div>
                    <div class="text-subtitle2 text-weight-bold text-blue-grey-10">
                      اطلاعات دانش‌آموز
                    </div>
                    <div class="text-caption text-grey-7">
                      مشخصات فردی، سجلی و اطلاعات تماس دانش‌آموز
                    </div>
                  </div>
                </div>
              </div>
            </q-card-section>

            <q-separator />

            <q-card-section class="q-pa-md">
              <q-form @submit.prevent="saveStudentInfo">
                <!-- تصویر پروفایل -->
                <div class="row items-center q-col-gutter-md q-mb-md">
                  <div class="col-12 col-sm-6">
                    <q-file
                      v-model="pictureFile"
                      outlined
                      dense
                      clearable
                      accept="image/jpeg,image/png,image/gif"
                      max-file-size="2097152"
                      label="تصویر پروفایل">
                      <template #prepend>
                        <q-icon name="photo_camera" />
                      </template>
                    </q-file>
                  </div>
                </div>

                <!-- بخش ۱: مشخصات فردی و سجلی -->
                <div class="text-caption text-weight-bold text-grey-8 q-mb-sm flex items-center">
                  <q-icon
                    name="fingerprint"
                    color="primary"
                    size="16px"
                    class="q-mr-xs" />
                  مشخصات فردی و سجلی:
                </div>

                <div class="row q-col-gutter-sm q-mb-md">
                  <div class="col-12 col-sm-6 col-md-4">
                    <q-input
                      v-model="form.first_name"
                      outlined
                      dense
                      label="نام *"
                      :rules="[val => !!val?.trim() || 'وارد کردن نام الزامی است']" />
                  </div>

                  <div class="col-12 col-sm-6 col-md-4">
                    <q-input
                      v-model="form.last_name"
                      outlined
                      dense
                      label="نام خانوادگی *"
                      :rules="[val => !!val?.trim() || 'وارد کردن نام خانوادگی الزامی است']" />
                  </div>

                  <div class="col-12 col-sm-6 col-md-4">
                    <q-input
                      v-model="form.national_id"
                      outlined
                      dense
                      dir="ltr"
                      label="کد ملی"
                      maxlength="10"
                      :rules="[
                        val => !val || /^\d{10}$/.test(val) || 'کد ملی باید ۱۰ رقم باشد'
                      ]" />
                  </div>

                  <div class="col-12 col-sm-6 col-md-4">
                    <form-builder-date
                      v-model:value="form.birth_date"
                      name="birth_date"
                      label="تاریخ تولد"
                      outlined
                      dense
                      clearable />
                  </div>
                </div>

                <!-- بخش ۲: اطلاعات تماس و سکونت -->
                <div class="text-caption text-weight-bold text-grey-8 q-mb-sm flex items-center">
                  <q-icon
                    name="contact_phone"
                    color="teal"
                    size="16px"
                    class="q-mr-xs" />
                  اطلاعات تماس و سکونت:
                </div>

                <div class="row q-col-gutter-sm">
                  <div class="col-12 col-sm-6">
                    <q-input
                      v-model="form.mobile"
                      outlined
                      dense
                      dir="ltr"
                      label="تلفن همراه" />
                  </div>

                  <div class="col-12 col-sm-6">
                    <q-input
                      v-model="form.email"
                      outlined
                      dense
                      dir="ltr"
                      type="email"
                      label="ایمیل" />
                  </div>

                  <div class="col-12">
                    <q-input
                      v-model="form.address"
                      outlined
                      dense
                      type="textarea"
                      rows="2"
                      label="آدرس" />
                  </div>
                </div>

                <q-separator class="q-my-md" />

                <div class="row items-center justify-end q-gutter-sm">
                  <q-btn
                    flat
                    color="grey-8"
                    icon="close"
                    label="انصراف"
                    :to="{ name: 'Panel.Student.Show', params: { id: studentId } }" />
                  <q-btn
                    unelevated
                    type="submit"
                    color="primary"
                    icon="save"
                    label="ذخیره تغییرات"
                    class="q-px-md"
                    :loading="saving" />
                </div>
              </q-form>
            </q-card-section>
          </q-card>
        </div>

        <!-- کارت تغییر کلمه عبور -->
        <div class="col-12 col-lg-4">
          <q-card
            flat
            bordered
            class="rounded-borders styled-card styled-card--security">
            <q-card-section class="bg-blue-grey-1 q-py-sm">
              <div class="row items-center q-gutter-x-sm">
                <q-avatar
                  size="28px"
                  color="deep-orange"
                  text-color="white"
                  icon="lock_reset" />
                <div>
                  <div class="text-subtitle2 text-weight-bold text-blue-grey-10">
                    تغییر کلمه عبور
                  </div>
                  <div class="text-caption text-grey-7">
                    تنظیم رمز عبور جدید برای حساب کاربری
                  </div>
                </div>
              </div>
            </q-card-section>

            <q-separator />

            <q-card-section class="q-pa-md">
              <div class="bg-amber-1 text-amber-10 q-pa-sm rounded-borders border-amber q-mb-md text-caption row items-center no-wrap">
                <q-icon
                  name="info"
                  color="amber-9"
                  size="18px"
                  class="q-mr-xs" />
                <span>کلمه عبور جدید باید حداقل ۶ کاراکتر و با تکرار آن یکسان باشد.</span>
              </div>

              <q-form
                ref="passwordFormRef"
                @submit.prevent="resetPassword">
                <div class="column q-gutter-sm">
                  <q-input
                    v-model="passwordForm.new_password"
                    outlined
                    dense
                    dir="ltr"
                    :type="showPassword ? 'text' : 'password'"
                    label="کلمه عبور جدید *"
                    :rules="[
                      val => !!val || 'وارد کردن کلمه عبور جدید الزامی است',
                      val => val.length >= 6 || 'کلمه عبور باید حداقل ۶ کاراکتر باشد'
                    ]">
                    <template #append>
                      <q-icon
                        :name="showPassword ? 'visibility_off' : 'visibility'"
                        class="cursor-pointer"
                        @click="showPassword = !showPassword" />
                    </template>
                  </q-input>

                  <q-input
                    v-model="passwordForm.new_password_confirmation"
                    outlined
                    dense
                    dir="ltr"
                    :type="showPasswordConfirmation ? 'text' : 'password'"
                    label="تکرار کلمه عبور جدید *"
                    :rules="[
                      val => !!val || 'تکرار کلمه عبور الزامی است',
                      val => val === passwordForm.new_password || 'کلمه عبور و تکرار آن یکسان نیستند'
                    ]">
                    <template #append>
                      <q-icon
                        :name="showPasswordConfirmation ? 'visibility_off' : 'visibility'"
                        class="cursor-pointer"
                        @click="showPasswordConfirmation = !showPasswordConfirmation" />
                    </template>
                  </q-input>
                </div>

                <q-btn
                  unelevated
                  type="submit"
                  color="deep-orange"
                  icon="key"
                  label="تغییر کلمه عبور"
                  :loading="resetPasswordLoading"
                  class="full-width q-mt-md" />
              </q-form>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- تخصیص کلاس و مدیریت اولیا -->
      <div class="q-mb-md">
        <student-class-assignment
          :student-id="Number(studentId)"
          :school-id="currentSchoolManager.currentSchool.value?.id"
          :term-enrollments="studentData?.term_enrollments || []"
          :readonly="false"
          @updated="loadPage" />
      </div>

      <student-guardian-manager
        :student-profile-id="studentData?.student_profile?.id || null"
        :guardians="studentData?.student_profile?.guardians || []"
        :readonly="false"
        @updated="loadPage" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import { ref, reactive, onMounted, computed } from 'vue'
import StudentAPI, { type StudentType } from 'src/repositories/student'
import UserAPI from 'src/repositories/user'
import { useCurrentSchool } from 'src/composables/useCurrentSchool'
import FormBuilderDate from 'src/components/controls/formBuilderCustomInput/FormBuilderDate.vue'
import StudentClassAssignment from 'src/components/StudentClassAssignment.vue'
import StudentGuardianManager from 'src/components/StudentGuardianManager.vue'

const studentApi = new StudentAPI()
const userApi = new UserAPI()
const currentSchoolManager = useCurrentSchool()

const $q = useQuasar()
const route = useRoute()
const router = useRouter()

const studentId = computed(() => route.params.id)

const loading = ref(true)
const saving = ref(false)
const resetPasswordLoading = ref(false)
const showPassword = ref(false)
const showPasswordConfirmation = ref(false)
const studentData = ref<StudentType | null>(null)
const pictureFile = ref<File | null>(null)
const passwordFormRef = ref()

const form = reactive<{
  first_name: string | null
  last_name: string | null
  national_id: string | null
  mobile: string | null
  email: string | null
  birth_date: string | null
  address: string | null
}>({
  first_name: null,
  last_name: null,
  national_id: null,
  mobile: null,
  email: null,
  birth_date: null,
  address: null
})

const passwordForm = reactive({
  new_password: '',
  new_password_confirmation: ''
})

function syncFormFromStudent (data: StudentType) {
  form.first_name = data.first_name ?? null
  form.last_name = data.last_name ?? null
  form.national_id = data.national_id ?? null
  form.mobile = data.mobile ?? null
  form.email = data.email ?? null
  form.birth_date = data.birth_date ?? null
  form.address = data.address ?? null
}

async function loadStudent () {
  try {
    const result = await studentApi.get(Number(studentId.value))
    studentData.value = result
    syncFormFromStudent(result)
  } catch (error) {
    $q.notify({
      icon: 'error',
      message: 'خطا در بارگذاری اطلاعات دانش‌آموز.',
      color: 'negative'
    })
  }
}

async function loadPage () {
  loading.value = true
  try {
    await loadStudent()
  } finally {
    loading.value = false
  }
}

async function saveStudentInfo () {
  saving.value = true
  try {
    let payload: FormData | Record<string, any>

    if (pictureFile.value) {
      const formData = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          formData.append(key, String(value))
        }
      })
      formData.append('picture', pictureFile.value)
      payload = formData
    } else {
      payload = { ...form }
    }

    const updated = await studentApi.update(Number(studentId.value), payload as any)
    studentData.value = updated
    syncFormFromStudent(updated)
    pictureFile.value = null

    $q.notify({
      icon: 'check',
      message: 'اطلاعات دانش‌آموز با موفقیت به‌روزرسانی شد.',
      color: 'positive'
    })
  } catch (error: any) {
    $q.notify({
      icon: 'error',
      message: error?.response?.data?.message || 'خطا در به‌روزرسانی اطلاعات.',
      color: 'negative'
    })
  } finally {
    saving.value = false
  }
}

async function resetPassword () {
  resetPasswordLoading.value = true
  try {
    const result = await userApi.resetPassword(Number(studentId.value), {
      new_password: passwordForm.new_password,
      new_password_confirmation: passwordForm.new_password_confirmation
    })

    $q.notify({
      message: result?.message || 'کلمه عبور با موفقیت تغییر یافت.',
      type: 'positive'
    })

    passwordForm.new_password = ''
    passwordForm.new_password_confirmation = ''
    passwordFormRef.value?.resetValidation()
  } catch (error: any) {
    $q.notify({
      message: error?.response?.data?.message || 'خطا در تغییر کلمه عبور.',
      type: 'negative'
    })
  } finally {
    resetPasswordLoading.value = false
  }
}

function goBack () {
  if (window.history.length > 1) {
    router.back()
    return
  }

  router.push({ name: 'Panel.Student.Show', params: { id: studentId.value } })
}

onMounted(async () => {
  await loadPage()
})
</script>

<style lang="scss" scoped>
.student-edit-page {
  .border {
    border: 1px solid #e0e0e0;
  }

  .border-amber {
    border: 1px solid #ffe082;
  }

  .styled-card {
    height: 100%;

    &--primary {
      border-top: 3px solid var(--q-primary);
    }

    &--security {
      border-top: 3px solid #ff5722;
    }
  }
}
</style>
