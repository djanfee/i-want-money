<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Key, Coin } from '@element-plus/icons-vue'

interface FormState {
  token: string
  gameToken: string
}

const STORAGE_KEY = 'i-want-money:form'
const DAILY_LIMIT = 100

// 解析 JWT 的 payload（兼容带 Bearer 前缀、base64url 编码）
const decodeJwtPayload = (token: string): Record<string, unknown> | null => {
  try {
    const raw = token.trim().replace(/^Bearer\s+/i, '')
    const parts = raw.split('.')
    if (parts.length < 2) return null
    let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    base64 += '='.repeat((4 - (base64.length % 4)) % 4)
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    )
    return JSON.parse(json)
  } catch {
    return null
  }
}

// 从两个 token 中解析 account 字段作为用户标识
const resolveAccount = (): string | null => {
  for (const t of [form.gameToken, form.token]) {
    const payload = decodeJwtPayload(t)
    const account = payload?.account
    if (account != null && account !== '') return String(account)
  }
  return null
}

// 当天日期（本地时区）YYYY-MM-DD
const getToday = (): string => {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const dailyKey = (account: string) => `i-want-money:daily:${account}`

const loadDailyCount = (account: string): number => {
  try {
    const raw = localStorage.getItem(dailyKey(account))
    if (!raw) return 0
    const parsed = JSON.parse(raw) as { date?: string; count?: number }
    if (parsed.date !== getToday()) return 0
    return parsed.count ?? 0
  } catch {
    return 0
  }
}

const saveDailyCount = (account: string, count: number) => {
  localStorage.setItem(dailyKey(account), JSON.stringify({ date: getToday(), count }))
}

const loadForm = (): FormState => {
  const fallback: FormState = { token: '', gameToken: '' }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<FormState>
    return {
      token: (parsed.token ?? '').trim(),
      gameToken: (parsed.gameToken ?? '').trim(),
    }
  } catch {
    return fallback
  }
}

const formRef = ref<FormInstance>()
const submitting = ref(false)

// 循环 / 每日计数的展示状态
const round = ref(0)
const currentAccount = ref('')
const dailyUsed = ref(0)

const form = reactive<FormState>(loadForm())

const trimForm = () => {
  form.token = form.token.trim()
  form.gameToken = form.gameToken.trim()
}

const saveForm = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(form))
}

const rules = reactive<FormRules<FormState>>({
  token: [{ required: true, message: '请输入 token', trigger: 'blur' }],
  gameToken: [{ required: true, message: '请输入游戏 token', trigger: 'blur' }],
})

// 接口一：领取救济金，使用 token + cookie
const claimRelief = async () => {
  const res = await fetch('/api-relief/api/z/hall/relief/claim', {
    method: 'GET',
    headers: {
      accept: '*/*',
      'content-type': 'application/json',
      authorization: form.token,
    },
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(`领取救济金失败 (${res.status})`)
  return data
}

// 接口二：游戏 spin，使用游戏 token
const gameSpin = async () => {
  const res = await fetch('/api-spin/three_coin_volcanoes/api/v1/game/spin', {
    method: 'POST',
    headers: {
      accept: '*/*',
      'content-type': 'application/json',
      authorization: `Bearer ${form.gameToken.trim().replace(/^Bearer\s+/i, '')}`,
    },
    body: JSON.stringify({
      bet_per_line: 40000000,
      lines: 1,
      client_command_timestamp: Date.now(),
    }),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(`游戏 spin 失败 (${res.status})`)
  return data
}

const handleSubmit = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  trimForm()
  await formEl.validate(async (valid) => {
    if (!valid) return
    saveForm()

    const account = resolveAccount()
    if (!account) {
      ElMessage.error('无法从 token 中解析出 account，请检查 token 是否正确')
      return
    }
    currentAccount.value = account

    let dailyCount = loadDailyCount(account)
    dailyUsed.value = dailyCount

    submitting.value = true
    round.value = 0
    try {
      while (true) {
        round.value += 1

        const reliefRes = await claimRelief()
        console.log(`第 ${round.value} 轮 领取救济金结果：`, reliefRes)
        // 如果返回的code为107002，则停止，并提示任务已成功执行
        if (reliefRes?.code === 107002) {
          ElMessage.success('已赏你小费，快去查看吧~')
          break
        }
        if (reliefRes?.code !== 1) {
          throw new Error(`领取救济金接口返回异常 code：${reliefRes?.code}`)
        }

        // 仅在领取救济金成功后累计一次并持久化
        dailyCount += 1
        dailyUsed.value = dailyCount
        saveDailyCount(account, dailyCount)

        const spinRes = await gameSpin()
        console.log(`第 ${round.value} 轮 游戏 spin 结果：`, spinRes)
        if (spinRes?.code !== 200) {
          throw new Error(`游戏 spin 接口返回异常 code：${spinRes?.code}`)
        }
      }
    } catch (err) {
      console.error(err)
      ElMessage.error(err instanceof Error ? err.message : '请求失败')
    } finally {
      submitting.value = false
    }
  })
}

const handleReset = (formEl: FormInstance | undefined) => {
  form.token = ''
  form.gameToken = ''
  formEl?.clearValidate()
  localStorage.removeItem(STORAGE_KEY)
}
</script>

<template>
  <main class="page">
    <div class="card">
      <header class="card__header">
        <h1 class="card__title">MONEY DADY</h1>
        <p class="card__subtitle">请填写以下三项凭据，均为必填</p>
      </header>

      <div v-if="currentAccount" class="status">
        <div class="status__item">
          <span class="status__label">账号</span>
          <span class="status__value">{{ currentAccount }}</span>
        </div>
        <div class="status__item">
          <span class="status__label">本次轮次</span>
          <span class="status__value">第 {{ round }} 轮</span>
        </div>
        <div class="status__item">
          <span class="status__label">今日已用</span>
          <span class="status__value">{{ dailyUsed }} / {{ DAILY_LIMIT }}</span>
        </div>
      </div>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        size="large"
        @submit.prevent="handleSubmit(formRef)"
      >
        <el-form-item label="Token" prop="token">
          <el-input
            v-model="form.token"
            placeholder="请输入 token"
            clearable
            :prefix-icon="Key"
          />
        </el-form-item>

        <el-form-item label="游戏 Token" prop="gameToken">
          <el-input
            v-model="form.gameToken"
            placeholder="请输入游戏 token"
            clearable
            :prefix-icon="Coin"
          />
        </el-form-item>

        <el-form-item class="card__actions">
          <el-button @click="handleReset(formRef)">重置</el-button>
          <el-button
            type="primary"
            native-type="submit"
            :loading="submitting"
            @click="handleSubmit(formRef)"
          >
            提交
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </main>
</template>

<style scoped>
.page {
  min-height: calc(100vh - 56px);
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%);
}

.card {
  width: 100%;
  max-width: 460px;
  background: #ffffff;
  border-radius: 18px;
  padding: 36px 32px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
}

.card__header {
  margin-bottom: 24px;
  text-align: center;
}

.card__title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
}

.card__subtitle {
  margin: 8px 0 0;
  font-size: 14px;
  color: #9ca3af;
}

.status {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
  padding: 14px 16px;
  border-radius: 12px;
  background: #f5f3ff;
  border: 1px solid #ede9fe;
}

.status__item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 80px;
}

.status__label {
  font-size: 12px;
  color: #9ca3af;
}

.status__value {
  font-size: 15px;
  font-weight: 600;
  color: #6d28d9;
  word-break: break-all;
}

.card__actions :deep(.el-form-item__content) {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
