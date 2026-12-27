<template>
  <div class="q-pa-md q-pa-lg-lg">
    <!-- هدر صفحه -->
    <q-card
      flat
      bordered
      class="q-mb-md bg-white">
      <q-card-section class="row items-center justify-between q-col-gutter-md">
        <div class="col-12 col-md-8">
          <div class="row items-center q-gutter-x-sm">
            <q-icon
              name="description"
              color="primary"
              size="28px" />
            <h1 class="text-h6 text-weight-bold q-my-none">
              مدیریت قالب پیام‌های آماده سیستمی
            </h1>
          </div>
          <p class="text-caption text-grey-7 q-mt-xs q-mb-none">
            قالب‌های پیام‌رسان بله را مدیریت کنید، متغیرهای متنی هر قالب را تعریف نمایید و برای تست به ادمین‌های متصل به بله ارسال کنید.
          </p>
        </div>

        <div class="col-12 col-md-4 row justify-end q-gutter-sm">
          <q-btn
            outline
            color="primary"
            icon="refresh"
            label="بروزرسانی"
            :loading="loading"
            @click="fetchTemplates" />
          <q-btn
            unelevated
            color="primary"
            icon="add"
            label="افزودن قالب جدید"
            @click="openCreateDialog" />
        </div>
      </q-card-section>
    </q-card>

    <!-- فیلترها -->
    <q-card
      flat
      bordered
      class="q-mb-md bg-white">
      <q-card-section class="row q-col-gutter-sm items-center">
        <div class="col-12 col-md-5">
          <q-input
            v-model="filters.search"
            outlined
            dense
            clearable
            debounce="350"
            label="جستجو بر اساس کلید، عنوان یا متن پیام..."
            @update:model-value="fetchTemplates">
            <template #prepend>
              <q-icon name="search" />
            </template>
          </q-input>
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <q-select
            v-model="filters.scope"
            outlined
            dense
            emit-value
            map-options
            label="محدوده قالب"
            :options="scopeOptions"
            @update:model-value="fetchTemplates" />
        </div>
        <div class="col-12 col-sm-6 col-md-2">
          <q-select
            v-model="filters.is_active"
            outlined
            dense
            emit-value
            map-options
            label="وضعیت"
            :options="statusOptions"
            @update:model-value="fetchTemplates" />
        </div>
      </q-card-section>
    </q-card>

    <!-- جدول قالب‌ها -->
    <q-card
      flat
      bordered
      class="bg-white">
      <q-table
        :rows="templates"
        :columns="columns"
        row-key="id"
        :loading="loading"
        flat
        :pagination="{ rowsPerPage: 20 }"
        no-data-label="هیچ قالب پیامی یافت نشد.">
        <template #body-cell-title="props">
          <q-td :props="props">
            <div class="text-weight-bold text-dark">
              {{ props.row.title }}
            </div>
            <div
              v-if="props.row.description"
              class="text-caption text-grey-7 ellipsis-2-lines"
              style="max-width: 280px">
              {{ props.row.description }}
            </div>
          </q-td>
        </template>

        <template #body-cell-key="props">
          <q-td :props="props">
            <q-badge
              color="blue-grey-1"
              text-color="blue-grey-9"
              class="q-pa-xs text-weight-medium"
              style="font-family: monospace">
              {{ props.row.key }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-scope="props">
          <q-td :props="props">
            <q-chip
              dense
              size="sm"
              :color="props.row.school_id ? 'amber-1' : 'indigo-1'"
              :text-color="props.row.school_id ? 'amber-10' : 'indigo-9'">
              {{ props.row.school_id ? (props.row.school?.name || `مدرسه #${props.row.school_id}`) : 'پیش‌فرض سیستم' }}
            </q-chip>
          </q-td>
        </template>

        <template #body-cell-variables="props">
          <q-td :props="props">
            <div
              class="row q-gutter-xs"
              style="max-width: 260px">
              <q-chip
                v-for="v in (props.row.variables || [])"
                :key="v.key"
                dense
                size="sm"
                color="grey-2"
                text-color="grey-9">
                {{ `{${v.key}\}` }}
                <q-tooltip>{{ v.label }} {{ v.example ? `(مثال: ${v.example})` : '' }}</q-tooltip>
              </q-chip>
              <span
                v-if="!props.row.variables || props.row.variables.length === 0"
                class="text-caption text-grey-5">
                بدون متغیر
              </span>
            </div>
          </q-td>
        </template>

        <template #body-cell-is_active="props">
          <q-td :props="props">
            <q-badge
              :color="props.row.is_active ? 'positive' : 'grey-5'"
              :label="props.row.is_active ? 'فعال' : 'غیرفعال'" />
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props">
            <div class="row no-wrap items-center justify-end q-gutter-xs">
              <q-btn
                unelevated
                dense
                size="sm"
                color="positive"
                icon="send"
                label="ارسال به ادمین سیستم"
                class="q-px-sm"
                @click="openTestSendDialog(props.row)" />

              <q-btn
                flat
                round
                dense
                color="primary"
                icon="edit"
                @click="openEditDialog(props.row)">
                <q-tooltip>ویرایش قالب</q-tooltip>
              </q-btn>

              <q-btn
                v-if="!(props.row.is_system && !props.row.school_id)"
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="confirmDelete(props.row)">
                <q-tooltip>حذف قالب</q-tooltip>
              </q-btn>
            </div>
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- دیالوگ ارسال تستی به ادمین سیستم -->
    <q-dialog
      v-model="testDialog.open"
      persistent>
      <q-card style="width: 680px; max-width: 95vw">
        <q-card-section class="row items-center justify-between bg-positive text-white">
          <div class="row items-center q-gutter-x-sm">
            <q-icon
              name="send"
              size="22px" />
            <div>
              <div class="text-subtitle1 text-weight-bold">
                ارسال تستی قالب به بله ادمین سیستم
              </div>
              <div class="text-caption">
                قالب: {{ testDialog.template?.title }}
              </div>
            </div>
          </div>
          <q-btn
            v-close-popup
            flat
            round
            dense
            icon="close" />
        </q-card-section>

        <q-card-section class="q-pt-lg">
          <div class="q-gutter-y-md">
            <q-banner
              v-if="!baleAdminsLoading && baleAdmins.length === 0"
              rounded
              class="bg-warning text-dark">
              <template #avatar>
                <q-icon name="warning" />
              </template>
              هیچ کاربری با نقش Admin که حساب بله خود را متصل کرده باشد یافت نشد. ابتدا از پروفایل خود به بله متصل شوید.
            </q-banner>

            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-select
                  v-model="testDialog.adminUserId"
                  outlined
                  dense
                  emit-value
                  map-options
                  :loading="baleAdminsLoading"
                  :options="baleAdminOptions"
                  label="انتخاب ادمین متصل به بله *"
                  hint="فقط کاربران دارای نقش Admin که به بله متصل هستند نمایش داده می‌شوند" />
              </div>
              <div class="col-12 col-sm-6">
                <form-builder-select-school
                  v-model:value="testDialog.schoolId"
                  label="انتخاب مدرسه (اختیاری — نام و لوگوی مدرسه)"
                  outlined
                  dense
                  clearable
                  @update:value="onTestSchoolChange" />
              </div>
            </div>

            <div v-if="testVariableKeys.length > 0">
              <div class="text-subtitle2 text-weight-bold q-mb-sm">
                مقادیر متغیرهای قالب
              </div>
              <div class="row q-col-gutter-sm">
                <div
                  v-for="item in testVariableKeys"
                  :key="item.key"
                  class="col-12 col-sm-6">
                  <q-input
                    v-model="testDialog.variables[item.key]"
                    outlined
                    dense
                    :label="`${item.label} (${item.key})`"
                    :placeholder="item.example || ''" />
                </div>
              </div>
            </div>

            <div>
              <div class="text-subtitle2 text-weight-bold q-mb-xs">
                پیش‌نمایش پیام در بله
              </div>
              <div class="bale-preview-box q-pa-md rounded-borders">
                <div
                  v-if="testDialog.selectedSchool?.logo"
                  class="q-mb-sm">
                  <q-img
                    :src="testDialog.selectedSchool.logo"
                    fit="contain"
                    style="max-height: 140px; border-radius: 8px; background: #fff" />
                </div>
                <div class="text-weight-bold q-mb-sm">
                  {{ renderedTestPreview.title }}
                </div>
                <div
                  v-if="renderedTestPreview.schoolHeader"
                  class="text-weight-bold q-mb-sm">
                  {{ renderedTestPreview.schoolHeader }}
                </div>
                <div style="white-space: pre-line; line-height: 1.7">
                  {{ renderedTestPreview.body }}
                </div>
                <div
                  v-if="renderedTestPreview.actionUrl"
                  class="q-mt-sm text-primary text-weight-medium">
                  🔗 {{ renderedTestPreview.actionText || 'مشاهده' }} ({{ renderedTestPreview.actionUrl }})
                </div>
              </div>
            </div>
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions
          align="right"
          class="q-pa-md">
          <q-btn
            v-close-popup
            flat
            label="انصراف"
            color="grey-7" />
          <q-btn
            unelevated
            color="positive"
            icon="send"
            label="ارسال به بله ادمین"
            :loading="testDialog.sending"
            :disable="!testDialog.adminUserId"
            @click="submitTestSend" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- دیالوگ ایجاد / ویرایش قالب -->
    <q-dialog
      v-model="formDialog.open"
      persistent>
      <q-card style="width: 780px; max-width: 96vw">
        <q-card-section class="row items-center justify-between bg-primary text-white">
          <div class="text-subtitle1 text-weight-bold">
            {{ formDialog.isEdit ? 'ویرایش قالب پیام' : 'افزودن قالب پیام جدید' }}
          </div>
          <q-btn
            v-close-popup
            flat
            round
            dense
            icon="close" />
        </q-card-section>

        <q-card-section
          class="q-pt-lg scroll"
          style="max-height: 75vh">
          <div class="q-gutter-y-md">
            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="formDialog.form.title"
                  outlined
                  dense
                  label="عنوان قالب *"
                  placeholder="مثلاً: یادآوری شرکت در آزمون آنلاین" />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="formDialog.form.key"
                  outlined
                  dense
                  label="کلید یکتا (انگلیسی) *"
                  placeholder="مثلاً: exam_reminder"
                  :readonly="formDialog.isEdit && formDialog.form.is_system && !formDialog.form.school_id"
                  hint="فقط حروف کوچک انگلیسی، اعداد، _ و -" />
              </div>
              <div class="col-12 col-sm-6">
                <form-builder-select-school
                  v-model:value="formDialog.form.school_id"
                  label="مدرسه (خالی = پیش‌فرض سیستم)"
                  outlined
                  dense
                  clearable />
              </div>
              <div class="col-12 col-sm-3">
                <q-select
                  v-model="formDialog.form.channel"
                  outlined
                  dense
                  emit-value
                  map-options
                  label="کانال"
                  :options="[{ label: 'بله (Bale)', value: 'bale' }]" />
              </div>
              <div class="col-12 col-sm-3 row items-center">
                <q-toggle
                  v-model="formDialog.form.is_active"
                  label="قالب فعال است"
                  color="positive" />
              </div>
              <div class="col-12">
                <q-input
                  v-model="formDialog.form.description"
                  outlined
                  dense
                  label="توضیحات کاربرد قالب" />
              </div>
              <div class="col-12">
                <q-input
                  v-model="formDialog.form.message_title"
                  outlined
                  dense
                  label="تیتر پیام در بله"
                  placeholder="مثلاً: یادآوری آزمون آنلاین" />
              </div>
              <div class="col-12">
                <q-input
                  v-model="formDialog.form.body"
                  outlined
                  type="textarea"
                  rows="5"
                  label="متن پیام *"
                  hint="برای قراردادن متغیر از فرمت {variable_key} استفاده کنید" />
              </div>
              <div class="col-12 col-sm-5">
                <q-input
                  v-model="formDialog.form.action_text"
                  outlined
                  dense
                  label="متن دکمه / لینک (اختیاری)" />
              </div>
              <div class="col-12 col-sm-7">
                <q-input
                  v-model="formDialog.form.action_url_template"
                  outlined
                  dense
                  label="الگوی لینک (اختیاری)"
                  placeholder="مثلاً: {action_url}" />
              </div>
            </div>

            <q-separator />

            <div>
              <div class="row items-center justify-between q-mb-sm">
                <div class="text-subtitle2 text-weight-bold">
                  متغیرهای متنی قالب
                </div>
                <q-btn
                  flat
                  dense
                  color="primary"
                  icon="add"
                  label="افزودن متغیر"
                  @click="addVariableRow" />
              </div>

              <div
                v-for="(variable, index) in formDialog.form.variables"
                :key="index"
                class="row q-col-gutter-sm items-center q-mb-xs">
                <div class="col-12 col-sm-3">
                  <q-input
                    v-model="variable.key"
                    outlined
                    dense
                    label="کلید متغیر"
                    placeholder="student_name" />
                </div>
                <div class="col-12 col-sm-4">
                  <q-input
                    v-model="variable.label"
                    outlined
                    dense
                    label="عنوان فارسی"
                    placeholder="نام دانش‌آموز" />
                </div>
                <div class="col-10 col-sm-4">
                  <q-input
                    v-model="variable.example"
                    outlined
                    dense
                    label="مقدار نمونه (برای تست)"
                    placeholder="علی رضایی" />
                </div>
                <div class="col-2 col-sm-1 row justify-center">
                  <q-btn
                    flat
                    round
                    dense
                    color="negative"
                    icon="delete"
                    @click="removeVariableRow(index)" />
                </div>
              </div>
            </div>
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions
          align="right"
          class="q-pa-md">
          <q-btn
            v-close-popup
            flat
            label="انصراف"
            color="grey-7" />
          <q-btn
            unelevated
            color="primary"
            icon="save"
            label="ذخیره قالب"
            :loading="formDialog.saving"
            @click="saveTemplate" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { useQuasar, type QTableColumn } from 'quasar'
import { computed, onMounted, reactive, ref } from 'vue'
import {
  messageTemplate as messageTemplateAPI,
  type BaleAdminUser,
  type MessageTemplateType,
  type MessageTemplateVariable
} from 'src/repositories/messageTemplate'
import SchoolAPI, { type SchoolType } from 'src/repositories/school'
import FormBuilderSelectSchool from 'src/components/controls/formBuilderCustomInput/FormBuilderSelectSchool.vue'

const $q = useQuasar()
const schoolAPI = new SchoolAPI()

const loading = ref(false)
const templates = ref<MessageTemplateType[]>([])
const baleAdminsLoading = ref(false)
const baleAdmins = ref<BaleAdminUser[]>([])

const filters = reactive<{
  search: string
  scope: 'all' | 'system' | 'school'
  is_active: '' | '1' | '0'
}>({
  search: '',
  scope: 'all',
  is_active: ''
})

const scopeOptions = [
  { label: 'همه قالب‌ها', value: 'all' },
  { label: 'فقط پیش‌فرض سیستم', value: 'system' },
  { label: 'فقط اختصاصی مدارس', value: 'school' }
]

const statusOptions = [
  { label: 'همه وضعیت‌ها', value: '' },
  { label: 'فعال', value: '1' },
  { label: 'غیرفعال', value: '0' }
]

const columns: QTableColumn[] = [
  { name: 'title', label: 'عنوان قالب', field: 'title', align: 'left' },
  { name: 'key', label: 'کلید', field: 'key', align: 'left' },
  { name: 'scope', label: 'محدوده', field: 'school_id', align: 'left' },
  { name: 'variables', label: 'متغیرها', field: 'variables', align: 'left' },
  { name: 'is_active', label: 'وضعیت', field: 'is_active', align: 'center' },
  { name: 'actions', label: 'عملیات', field: 'actions', align: 'right' }
]

const testDialog = reactive<{
  open: boolean
  sending: boolean
  template: MessageTemplateType | null
  adminUserId: number | null
  schoolId: number | null
  selectedSchool: SchoolType | null
  variables: Record<string, string>
}>({
  open: false,
  sending: false,
  template: null,
  adminUserId: null,
  schoolId: null,
  selectedSchool: null,
  variables: {}
})

const formDialog = reactive<{
  open: boolean
  isEdit: boolean
  saving: boolean
  form: MessageTemplateType
}>({
  open: false,
  isEdit: false,
  saving: false,
  form: createEmptyForm()
})

function createEmptyForm (): MessageTemplateType {
  return {
    id: null,
    school_id: null,
    key: '',
    title: '',
    description: null,
    channel: 'bale',
    message_title: '',
    body: '',
    action_text: null,
    action_url_template: null,
    variables: [],
    is_active: true,
    is_system: false
  }
}

const baleAdminOptions = computed(() =>
  baleAdmins.value.map((admin) => {
    const fullName = [admin.first_name, admin.last_name].filter(Boolean).join(' ').trim() || admin.username
    const baleTag = admin.bale_username ? ` (@${admin.bale_username})` : ''
    return {
      label: `${fullName} — ${admin.username}${baleTag}`,
      value: admin.id
    }
  })
)

const testVariableKeys = computed<MessageTemplateVariable[]>(() => {
  const tpl = testDialog.template
  if (!tpl) {
    return []
  }

  const defined = Array.isArray(tpl.variables) ? [...tpl.variables] : []
  const definedKeys = new Set(defined.map((v) => v.key))

  const combinedText = [tpl.message_title, tpl.body, tpl.action_text, tpl.action_url_template]
    .filter(Boolean)
    .join(' ')
  const matches = combinedText.matchAll(/\{\{?([a-zA-Z0-9_]+)\}?\}/g)

  for (const match of matches) {
    const key = match[1]
    if (key && !definedKeys.has(key)) {
      definedKeys.add(key)
      defined.push({ key, label: key, example: '' })
    }
  }

  return defined
})

function replacePlaceholders (text: string | null | undefined, vars: Record<string, string>): string {
  if (!text) {
    return ''
  }
  const normalized = text.replace(/\\r\\n|\\n/g, '\n')
  return normalized.replace(/\{\{?([a-zA-Z0-9_]+)\}?\}/g, (full, key: string) => {
    const val = vars[key]
    return val !== undefined && val !== '' ? val : full
  })
}

const renderedTestPreview = computed(() => {
  const tpl = testDialog.template
  if (!tpl) {
    return { title: '', schoolHeader: '', body: '', actionText: '', actionUrl: '' }
  }
  const schoolName = testDialog.selectedSchool?.name || ''
  const previewVars = {
    ...testDialog.variables,
    ...(schoolName && !testDialog.variables.school_name ? { school_name: schoolName } : {})
  }
  const rawTitle = tpl.message_title || tpl.title
  const hasSchoolPlaceholder = rawTitle.includes('{school_name}') || tpl.body.includes('{school_name}')
  return {
    title: replacePlaceholders(rawTitle, previewVars),
    schoolHeader: schoolName && !hasSchoolPlaceholder ? `🏫 ${schoolName}` : '',
    body: replacePlaceholders(tpl.body, previewVars),
    actionText: replacePlaceholders(tpl.action_text, previewVars),
    actionUrl: replacePlaceholders(tpl.action_url_template, previewVars)
  }
})

async function fetchTemplates () {
  loading.value = true
  try {
    const params: Record<string, unknown> = { per_page: 100 }
    if (filters.search) {
      params.search = filters.search
    }
    if (filters.scope !== 'all') {
      params.scope = filters.scope
    }
    if (filters.is_active !== '') {
      params.is_active = filters.is_active
    }
    const res = await messageTemplateAPI.index(params)
    templates.value = Array.isArray(res) ? res : (res.data || [])
  } catch {
    $q.notify({ type: 'negative', message: 'خطا در دریافت لیست قالب‌های پیام' })
  } finally {
    loading.value = false
  }
}

async function fetchBaleAdmins () {
  baleAdminsLoading.value = true
  try {
    baleAdmins.value = await messageTemplateAPI.getBaleAdmins()
    if (!testDialog.adminUserId && baleAdmins.value.length > 0 && baleAdmins.value[0]) {
      testDialog.adminUserId = baleAdmins.value[0].id
    }
  } catch {
    $q.notify({ type: 'negative', message: 'خطا در دریافت لیست ادمین‌های متصل به بله' })
  } finally {
    baleAdminsLoading.value = false
  }
}

function openTestSendDialog (template: MessageTemplateType) {
  testDialog.template = template
  testDialog.schoolId = template.school_id ?? null
  testDialog.selectedSchool = null
  testDialog.variables = {}
  for (const v of template.variables || []) {
    if (v.key) {
      testDialog.variables[v.key] = v.example || ''
    }
  }
  testDialog.open = true
  void fetchBaleAdmins()
  if (testDialog.schoolId) {
    void onTestSchoolChange(testDialog.schoolId)
  }
}

async function onTestSchoolChange (schoolId: number | null) {
  if (!schoolId) {
    testDialog.selectedSchool = null
    return
  }
  try {
    const school = await schoolAPI.get(schoolId, false)
    testDialog.selectedSchool = school
    if (school.name && 'school_name' in testDialog.variables) {
      testDialog.variables.school_name = school.name
    }
  } catch {
    testDialog.selectedSchool = null
  }
}

async function submitTestSend () {
  if (!testDialog.template?.id || !testDialog.adminUserId) {
    return
  }

  testDialog.sending = true
  try {
    const response = await messageTemplateAPI.sendTest(testDialog.template.id, {
      admin_user_id: testDialog.adminUserId,
      school_id: testDialog.schoolId,
      variables: testDialog.variables
    })
    if (response.sent) {
      const adminName = [response.admin.first_name, response.admin.last_name].filter(Boolean).join(' ') || response.admin.username
      $q.notify({
        type: 'positive',
        message: `پیام تستی با موفقیت به بله ${adminName} ارسال شد.`
      })
      testDialog.open = false
    } else {
      $q.notify({ type: 'warning', message: 'ارسال پیام انجام نشد.' })
    }
  } catch (error: any) {
    const msg = error?.response?.data?.message || 'خطا در ارسال پیام تستی به بله'
    $q.notify({ type: 'negative', message: msg })
  } finally {
    testDialog.sending = false
  }
}

function openCreateDialog () {
  formDialog.isEdit = false
  formDialog.form = createEmptyForm()
  formDialog.open = true
}

function openEditDialog (template: MessageTemplateType) {
  formDialog.isEdit = true
  formDialog.form = {
    ...template,
    variables: (template.variables || []).map((v) => ({ ...v }))
  }
  formDialog.open = true
}

function addVariableRow () {
  formDialog.form.variables.push({ key: '', label: '', example: '' })
}

function removeVariableRow (index: number) {
  formDialog.form.variables.splice(index, 1)
}

async function saveTemplate () {
  if (!formDialog.form.title?.trim() || !formDialog.form.key?.trim() || !formDialog.form.body?.trim()) {
    $q.notify({ type: 'warning', message: 'عنوان، کلید یکتا و متن پیام الزامی هستند.' })
    return
  }

  formDialog.saving = true
  try {
    const payload: MessageTemplateType = {
      ...formDialog.form,
      variables: (formDialog.form.variables || []).filter((v) => v.key?.trim() && v.label?.trim())
    }

    if (formDialog.isEdit && formDialog.form.id) {
      await messageTemplateAPI.update(formDialog.form.id, payload)
      $q.notify({ type: 'positive', message: 'قالب پیام با موفقیت بروزرسانی شد.' })
    } else {
      await messageTemplateAPI.create(payload)
      $q.notify({ type: 'positive', message: 'قالب پیام جدید با موفقیت ثبت شد.' })
    }
    formDialog.open = false
    await fetchTemplates()
  } catch (error: any) {
    const msg = error?.response?.data?.message || 'خطا در ذخیره قالب پیام'
    $q.notify({ type: 'negative', message: msg })
  } finally {
    formDialog.saving = false
  }
}

function confirmDelete (template: MessageTemplateType) {
  if (!template.id) {
    return
  }
  $q.dialog({
    title: 'حذف قالب پیام',
    message: `آیا از حذف قالب «${template.title}» مطمئن هستید؟`,
    cancel: { label: 'انصراف', flat: true },
    ok: { label: 'حذف', color: 'negative', unelevated: true }
  }).onOk(async () => {
    try {
      await messageTemplateAPI.delete(template.id!)
      $q.notify({ type: 'positive', message: 'قالب با موفقیت حذف شد.' })
      await fetchTemplates()
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'خطا در حذف قالب پیام'
      $q.notify({ type: 'negative', message: msg })
    }
  })
}

onMounted(() => {
  void fetchTemplates()
})
</script>

<style scoped>
.bale-preview-box {
  background: #f4f7fb;
  border: 1px solid #dce5f2;
  color: #1e293b;
}
</style>
