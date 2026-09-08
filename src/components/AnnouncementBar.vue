<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Bell, ArrowRight } from '@element-plus/icons-vue'
import { fetchAnnouncements, type Announcement, type AnnouncementType } from '@/api/announcement'

const TYPE_LABEL: Record<AnnouncementType, string> = {
  info: '通知',
  warning: '重要',
  success: '更新',
}

const TYPE_TAG: Record<AnnouncementType, 'info' | 'warning' | 'success'> = {
  info: 'info',
  warning: 'warning',
  success: 'success',
}

const list = ref<Announcement[]>([])
const loading = ref(true)
const dialogVisible = ref(false)
const activeId = ref<number | null>(null)
const tickerIndex = ref(0)

let tickerTimer: ReturnType<typeof setInterval> | null = null

const current = computed(() => list.value[tickerIndex.value] ?? null)

const load = async () => {
  loading.value = true
  try {
    list.value = await fetchAnnouncements()
    tickerIndex.value = 0
    startTicker()
  } catch (err) {
    console.error(err)
    list.value = []
  } finally {
    loading.value = false
  }
}

const startTicker = () => {
  stopTicker()
  if (list.value.length <= 1) return
  tickerTimer = setInterval(() => {
    tickerIndex.value = (tickerIndex.value + 1) % list.value.length
  }, 4000)
}

const stopTicker = () => {
  if (tickerTimer) {
    clearInterval(tickerTimer)
    tickerTimer = null
  }
}

const openAll = () => {
  activeId.value = current.value?.id ?? list.value[0]?.id ?? null
  dialogVisible.value = true
}

const openItem = (item: Announcement) => {
  activeId.value = item.id
  dialogVisible.value = true
}

onMounted(load)
onUnmounted(stopTicker)
</script>

<template>
  <div v-if="loading || list.length" class="bar">
    <div class="bar__inner">
      <span class="bar__badge">
        <el-icon><Bell /></el-icon>
        公告
      </span>

      <p v-if="loading" class="bar__loading">正在加载公告…</p>

      <button
        v-else-if="current"
        type="button"
        class="bar__ticker"
        @mouseenter="stopTicker"
        @mouseleave="startTicker"
        @click="openItem(current)"
      >
        <transition name="ticker" mode="out-in">
          <span :key="current.id" class="bar__ticker-text">
            <el-tag :type="TYPE_TAG[current.type]" size="small" effect="plain" round>
              {{ TYPE_LABEL[current.type] }}
            </el-tag>
            {{ current.title }}
          </span>
        </transition>
      </button>

      <el-button v-if="!loading && list.length" type="primary" link @click="openAll">
        全部
        <el-icon class="el-icon--right"><ArrowRight /></el-icon>
      </el-button>
    </div>
  </div>

  <el-dialog v-model="dialogVisible" title="平台公告" width="520px" align-center destroy-on-close>
    <ul class="ann-list">
      <li
        v-for="item in list"
        :key="item.id"
        class="ann-item"
        :class="{ 'ann-item--active': item.id === activeId }"
      >
        <div class="ann-item__meta">
          <el-tag :type="TYPE_TAG[item.type]" size="small" effect="light">
            {{ TYPE_LABEL[item.type] }}
          </el-tag>
          <time class="ann-item__time">{{ item.publishedAt }}</time>
        </div>
        <h3 class="ann-item__title">{{ item.title }}</h3>
        <p class="ann-item__content">{{ item.content }}</p>
      </li>
    </ul>
  </el-dialog>
</template>

<style scoped>
.bar {
  background: #f5f3ff;
  border-bottom: 1px solid #ede9fe;
}

.bar__inner {
  max-width: 1200px;
  margin: 0 auto;
  height: 40px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.bar__badge {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #6d28d9;
  background: #ede9fe;
}

.bar__loading {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: #9ca3af;
}

.bar__ticker {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  padding: 0;
  background: transparent;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
}

.bar__ticker-text {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  font-size: 13px;
  font-weight: 500;
  color: #4b5563;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bar__ticker:hover .bar__ticker-text {
  color: #6d28d9;
}

.ticker-enter-active,
.ticker-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.ticker-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.ticker-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.ann-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: min(60vh, 480px);
  overflow: auto;
}

.ann-item {
  padding: 14px 16px;
  border-radius: 12px;
  background: #f9fafb;
  border: 1px solid #f3f4f6;
}

.ann-item--active {
  background: #f5f3ff;
  border-color: #ede9fe;
}

.ann-item__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.ann-item__time {
  font-size: 12px;
  color: #9ca3af;
}

.ann-item__title {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
}

.ann-item__content {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: #6b7280;
}
</style>
