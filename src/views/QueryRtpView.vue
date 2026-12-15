<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import type { FormInstance } from 'element-plus'
import { OfficeBuilding, Coin, User, Search } from '@element-plus/icons-vue'
import { queryUserRtp } from '@/api/userRtp'

const fields = [
  { name: 'merchant', label: '商户 ID', icon: OfficeBuilding },
  { name: 'currency', label: '货币', icon: Coin },
  { name: 'userId', label: '用户 ID', icon: User },
] as const
const form = reactive({ merchant: '', currency: '', userId: '' })
const formRef = ref<FormInstance>()
const loading = ref(false)
const result = ref<string | null>()
const error = ref('')

function clearResult() {
  result.value = undefined
  error.value = ''
}

watch(form, clearResult)

function reset() {
  formRef.value?.resetFields()
  clearResult()
}

async function submit() {
  if (loading.value || !formRef.value) return
  loading.value = true
  clearResult()
  try {
    if (!(await formRef.value.validate().catch(() => false))) return
    result.value = await queryUserRtp(
      form.merchant.trim(),
      form.currency.trim(),
      form.userId.trim(),
    )
  } catch (err) {
    error.value = err instanceof Error ? `查询失败（${err.message}）` : '查询失败'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="page">
    <section class="card">
      <h1>查询用户 RTP</h1>
      <el-form
        ref="formRef"
        :model="form"
        :disabled="loading"
        label-position="top"
        size="large"
        @submit.prevent="submit"
      >
        <el-form-item
          v-for="field in fields"
          :key="field.name"
          :label="field.label"
          :prop="field.name"
          :rules="{
            required: true,
            whitespace: true,
            message: '请输入' + field.label,
            trigger: 'blur',
          }"
        >
          <el-input
            v-model="form[field.name]"
            :placeholder="'请输入' + field.label"
            :prefix-icon="field.icon"
            clearable
          />
        </el-form-item>
        <div class="actions">
          <el-button @click="reset">重置</el-button>
          <el-button type="primary" native-type="submit" :icon="Search" :loading="loading">
            查询
          </el-button>
        </div>
      </el-form>
      <div aria-live="polite">
        <el-alert v-if="error" :title="error" type="error" :closable="false" show-icon />
        <div v-else-if="result !== undefined" class="result">
          <span v-if="result === null">键不存在或已过期</span>
          <span v-else-if="result === ''">空字符串</span>
          <template v-else
            >用户 RTP
            <pre>{{ result }}</pre>
          </template>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.page {
  flex: 1;
  display: grid;
  place-items: center;
  padding: 24px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899);
}

.card {
  width: 100%;
  min-width: 0;
  max-width: 460px;
  padding: 36px 32px;
  border-radius: 18px;
  background: white;
  color: #1f2937;
  box-shadow: 0 20px 60px rgb(0 0 0 / 18%);
}

h1 {
  margin-bottom: 24px;
  text-align: center;
  font-size: 24px;
  font-weight: 700;
}

.actions {
  text-align: right;
}

.result,
.el-alert {
  margin-top: 20px;
}

.result {
  padding: 16px;
  border-radius: 10px;
  background: #f5f3ff;
  color: #5b21b6;
}

pre {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 20px;
}
</style>
