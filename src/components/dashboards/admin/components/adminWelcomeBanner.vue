<template>
  <q-card
    class="banner-command-card q-mb-md"
    :class="overallStatus.cardClass">
    <div class="command-card-noise" />
    <div class="command-scanline" />

    <q-card-section class="banner-inner">
      <div class="row items-center justify-between q-col-gutter-md">
        <!-- بخش راست: حلقه متحرک وضعیت + عنوان و اطلاعات واقعی -->
        <div class="col-12 col-lg-auto">
          <div class="row items-center no-wrap q-gutter-x-md">
            <!-- حلقه متحرک وضعیت سلامت سرور -->
            <div class="command-icon-display">
              <div class="icon-orbit-ring" />
              <div class="icon-ring-pulse" />
              <q-spinner-orbit
                v-if="healthLoading"
                size="28px"
                color="teal-3" />
              <q-icon
                v-else
                :name="overallStatus.icon"
                size="26px"
                class="center-status-icon" />
              <span class="icon-status-sub">{{ overallStatus.shortLabel }}</span>
            </div>

            <!-- عنوان و متریک‌های کاربردی -->
            <div class="banner-meta">
              <div class="banner-eyebrow">
                <q-icon
                  name="monitor_heart"
                  size="14px" />
                <span>داشبورد مدیریت سنجاد</span>
              </div>

              <h1 class="legend-title">
                وضعیت سلامت و پایداری سرور
              </h1>

              <div class="banner-info-pills row wrap items-center q-gutter-xs">
                <div class="mini-row">
                  <q-icon
                    name="calendar_today"
                    size="12px"
                    class="row-icon" />
                  <span class="row-value">{{ todayLabel }}</span>
                </div>

                <div class="mini-row">
                  <span class="live-pulse-dot" />
                  <span class="row-label">پاسخ API:</span>
                  <span
                    v-if="responseTime !== null"
                    class="row-value text-mono"
                    dir="ltr">
                    {{ responseTime }} ms
                  </span>
                  <q-spinner
                    v-else
                    size="11px"
                    color="teal-3" />
                  <q-tooltip class="bg-dark text-caption">
                    {{ serverHealthLabel }}
                  </q-tooltip>
                </div>

                <div
                  v-if="!healthLoading && !healthError && totalServices > 0"
                  class="mini-row"
                  :class="hasIssues ? 'mini-row--alert' : 'mini-row--ok'">
                  <q-icon
                    :name="hasIssues ? 'warning_amber' : 'verified'"
                    size="13px"
                    class="row-icon" />
                  <span class="row-value">
                    {{ hasIssues ? `${issueResults.length} سرویس نیازمند اقدام فوری` : `تمام ${totalServices} سرویس پایدار` }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- بخش چپ: دکمه‌های عملیاتی ادمین -->
        <div class="col-12 col-lg-auto">
          <div class="banner-actions row wrap items-center justify-end q-gutter-xs">
            <q-btn
              unelevated
              no-caps
              icon="refresh"
              label="بروزرسانی وضعیت"
              :loading="healthLoading"
              class="cyber-action-btn btn-refresh"
              @click="emit('refresh-health')">
              <q-tooltip class="bg-dark text-caption">
                بروزرسانی وضعیت سلامت سرویس‌های سرور
              </q-tooltip>
            </q-btn>

            <q-btn
              unelevated
              no-caps
              icon="terminal"
              label="کنسول DevOps"
              class="cyber-action-btn btn-devops"
              @click="emit('open-dev-modal')">
              <q-tooltip class="bg-dark text-caption">
                اجرای فرمان‌های امن Artisan و پایش کانتینر
              </q-tooltip>
            </q-btn>

            <q-btn
              unelevated
              no-caps
              icon="receipt_long"
              label="لاگ‌های سامانه"
              class="cyber-action-btn btn-logs"
              @click="emit('open-log-modal')">
              <q-tooltip class="bg-dark text-caption">
                مشاهده خطاهای لاراول و لاگ کوئری‌ها
              </q-tooltip>
            </q-btn>

            <q-btn
              unelevated
              no-caps
              icon="bolt"
              label="بهینه‌سازی کش"
              :loading="optimizing"
              class="cyber-action-btn btn-optimize"
              @click="emit('optimize')">
              <q-tooltip class="bg-dark text-caption">
                بهینه‌سازی کش و کانفیگ لاراول (Optimize)
              </q-tooltip>
            </q-btn>

            <q-btn
              unelevated
              no-caps
              icon="dns"
              label="پاک کردن کش DNS"
              :loading="clearingDnsCache"
              class="cyber-action-btn btn-dns"
              @click="emit('clear-dns-cache')">
              <q-tooltip class="bg-dark text-caption">
                پاک کردن دستی کش IP دامنه‌های خارجی
              </q-tooltip>
            </q-btn>
          </div>
        </div>
      </div>

      <!-- نوار هشدارهای سیستمی در هدر -->
      <transition name="fade">
        <div
          v-if="!healthError && hasIssues"
          class="header-alert-strip q-mt-md">
          <div class="row items-start no-wrap q-gutter-x-sm">
            <q-icon
              name="warning_amber"
              size="20px"
              class="alert-strip-icon q-mt-xs" />

            <div class="col">
              <div class="alert-strip-title">
                تعداد {{ issueResults.length }} هشدار سیستمی گزارش شده است:
              </div>

              <div class="issue-chips row wrap q-gutter-xs q-mt-xs">
                <span
                  v-for="issue in issueResults"
                  :key="issue.name"
                  class="issue-chip">
                  <strong>{{ issue.label }}:</strong>
                  {{ issue.shortSummary || issue.notificationMessage }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { StoredCheckResult } from 'src/repositories/dashboard'

const props = withDefaults(
  defineProps<{
    responseTime: number | null
    optimizing?: boolean
    clearingDnsCache?: boolean
    healthLoading?: boolean
    issueResults?: StoredCheckResult[]
    totalServices?: number
    healthError?: string
  }>(),
  {
    optimizing: false,
    clearingDnsCache: false,
    healthLoading: false,
    issueResults: () => [],
    totalServices: 0,
    healthError: ''
  }
)

const emit = defineEmits<{
  (e: 'open-dev-modal'): void
  (e: 'open-log-modal'): void
  (e: 'optimize'): void
  (e: 'clear-dns-cache'): void
  (e: 'refresh-health'): void
}>()

const hasIssues = computed(() => props.issueResults.length > 0)

const todayLabel = computed(() =>
  new Intl.DateTimeFormat('fa-IR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date())
)

const serverHealthLabel = computed(() => {
  if (props.responseTime === null) return 'در حال سنجش زمان پاسخ‌گویی...'
  if (props.responseTime <= 250) return 'سرعت پاسخ‌دهی API عالی است'
  if (props.responseTime <= 700) return 'سرعت پاسخ‌دهی API پایدار است'
  return 'زمان پاسخ‌دهی API کندتر از حد معمول است'
})

const overallStatus = computed(() => {
  if (props.healthLoading) {
    return {
      shortLabel: 'پایش...',
      icon: 'sync',
      cardClass: 'theme-pending'
    }
  }

  if (props.healthError) {
    return {
      shortLabel: 'خطای ارتباط',
      icon: 'error_outline',
      cardClass: 'theme-danger'
    }
  }

  if (hasIssues.value) {
    return {
      shortLabel: `${props.issueResults.length} هشدار`,
      icon: 'warning_amber',
      cardClass: 'theme-warning'
    }
  }

  return {
    shortLabel: 'عملیاتی / سالم',
    icon: 'verified_user',
    cardClass: 'theme-healthy'
  }
})
</script>

<style lang="scss" scoped>
.banner-command-card {
  --neon: #2dd4bf;
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  color: #e2e8f0;
  background: linear-gradient(145deg, #181534 0%, #1f1943 55%, #131c36 100%);
  border: 1px solid rgba(148, 163, 184, 0.16);
  box-shadow:
    0 20px 45px -18px rgba(15, 10, 45, 0.65),
    0 0 0 1px rgba(255, 255, 255, 0.05) inset;
  isolation: isolate;
}

.theme-pending {
  --neon: #818cf8;
}

.theme-warning {
  --neon: #f59e0b;
  border-color: rgba(245, 158, 11, 0.4);
  background: linear-gradient(145deg, #251a1a 0%, #221936 55%, #14192e 100%);
}

.theme-danger {
  --neon: #ef4444;
  border-color: rgba(239, 68, 68, 0.45);
  background: linear-gradient(145deg, #2a1222 0%, #20132b 55%, #151026 100%);
}

.command-card-noise {
  position: absolute;
  inset: 0;
  opacity: 0.08;
  pointer-events: none;
  background-image: radial-gradient(rgba(255, 255, 255, 0.9) 0.7px, transparent 0.7px);
  background-size: 15px 15px;
}

.command-scanline {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: linear-gradient(180deg, transparent 0%, rgba(255, 255, 255, 0.04) 48%, transparent 52%);
  background-size: 100% 220%;
  animation: radarScan 5.5s linear infinite;
}

.banner-inner {
  position: relative;
  z-index: 2;
  padding: 18px 22px;
}

/* حلقه وضعیت متحرک هم‌استایل کارت‌های سلامت */
.command-icon-display {
  position: relative;
  flex-shrink: 0;
  width: 82px;
  height: 82px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at center, rgba(45, 212, 191, 0.12) 0%, rgba(15, 23, 42, 0.74) 100%);
  box-shadow:
    0 0 18px rgba(15, 23, 42, 0.45),
    inset 0 0 14px rgba(255, 255, 255, 0.04);
  color: var(--neon);

  .icon-orbit-ring {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 2px dashed var(--neon);
    opacity: 0.55;
    animation: orbitSpin 18s linear infinite;
    pointer-events: none;
  }

  .icon-ring-pulse {
    position: absolute;
    inset: -5px;
    border-radius: 50%;
    border: 1px solid var(--neon);
    opacity: 0.25;
    animation: ringPulse 2.6s ease-out infinite;
    pointer-events: none;
  }

  .center-status-icon {
    filter: drop-shadow(0 0 8px var(--neon));
  }

  .icon-status-sub {
    font-size: 8.5px;
    font-weight: 800;
    margin-top: 3px;
    color: #f1f5f9;
    opacity: 0.92;
  }
}

.banner-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 700;
  color: rgba(226, 232, 240, 0.65);
  margin-bottom: 2px;
}

.legend-title {
  margin: 0 0 8px;
  color: var(--neon);
  font-size: 17px;
  font-weight: 900;
  line-height: 1.35;
  text-shadow: 0 0 14px rgba(45, 212, 191, 0.22);
}

.mini-row {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 11.5px;

  .row-icon {
    color: var(--neon);
  }

  .row-label {
    color: rgba(226, 232, 240, 0.65);
    font-weight: 600;
  }

  .row-value {
    color: #f8fafc;
    font-weight: 800;
  }
}

.mini-row--ok {
  background: rgba(45, 212, 191, 0.08);
  border-color: rgba(45, 212, 191, 0.26);
}

.mini-row--alert {
  background: rgba(245, 158, 11, 0.12);
  border-color: rgba(245, 158, 11, 0.35);

  .row-value {
    color: #fde68a;
  }
}

.text-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.live-pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--neon);
  box-shadow: 0 0 8px var(--neon);
  animation: pulseDot 1.6s ease-in-out infinite;
}

/* دکمه‌های عملیاتی */
.cyber-action-btn {
  border-radius: 11px;
  font-size: 12px;
  font-weight: 700;
  padding: 7px 13px;
  transition: all 0.25s ease;
}

.btn-refresh {
  background: rgba(129, 140, 248, 0.14);
  border: 1px solid rgba(129, 140, 248, 0.42);
  color: #e0e7ff;

  &:hover {
    background: rgba(129, 140, 248, 0.25);
    border-color: #818cf8;
    color: #ffffff;
    box-shadow: 0 0 16px rgba(129, 140, 248, 0.3);
    transform: translateY(-1px);
  }
}

.btn-devops {
  background: rgba(45, 212, 191, 0.14);
  border: 1px solid rgba(45, 212, 191, 0.42);
  color: #99f6e4;

  &:hover {
    background: rgba(45, 212, 191, 0.24);
    border-color: #2dd4bf;
    color: #ffffff;
    box-shadow: 0 0 16px rgba(45, 212, 191, 0.3);
    transform: translateY(-1px);
  }
}

.btn-logs {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(148, 163, 184, 0.25);
  color: #e2e8f0;

  &:hover {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(148, 163, 184, 0.45);
    color: #ffffff;
    transform: translateY(-1px);
  }
}

.btn-optimize {
  background: rgba(245, 158, 11, 0.14);
  border: 1px solid rgba(245, 158, 11, 0.42);
  color: #fde68a;

  &:hover {
    background: rgba(245, 158, 11, 0.24);
    border-color: #f59e0b;
    color: #ffffff;
    box-shadow: 0 0 16px rgba(245, 158, 11, 0.3);
    transform: translateY(-1px);
  }
}

.btn-dns {
  background: rgba(6, 182, 212, 0.14);
  border: 1px solid rgba(6, 182, 212, 0.42);
  color: #a5f3fc;

  &:hover {
    background: rgba(6, 182, 212, 0.24);
    border-color: #06b6d4;
    color: #ffffff;
    box-shadow: 0 0 16px rgba(6, 182, 212, 0.3);
    transform: translateY(-1px);
  }
}

/* نوار هشدارهای سیستمی داخل هدر */
.header-alert-strip {
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(251, 191, 36, 0.32);
}

.alert-strip-icon {
  color: #fbbf24;
  flex-shrink: 0;
}

.alert-strip-title {
  font-size: 12.5px;
  font-weight: 800;
  color: #fde68a;
}

.issue-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 8px;
  background: rgba(15, 23, 42, 0.65);
  border: 1px solid rgba(251, 191, 36, 0.24);
  font-size: 11px;
  color: #f1f5f9;
}

@keyframes radarScan {
  0% {
    background-position: 0% -100%;
  }
  100% {
    background-position: 0% 200%;
  }
}

@keyframes orbitSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes ringPulse {
  0% {
    transform: scale(0.95);
    opacity: 0.45;
  }
  70% {
    transform: scale(1.12);
    opacity: 0;
  }
  100% {
    transform: scale(1.12);
    opacity: 0;
  }
}

@keyframes pulseDot {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(0.8);
  }
}

@media (max-width: 1439px) {
  .banner-actions {
    justify-content: flex-start;
  }
}

@media (max-width: 599px) {
  .banner-actions {
    width: 100%;

    .cyber-action-btn {
      flex: 1 1 auto;
    }
  }
}
</style>
