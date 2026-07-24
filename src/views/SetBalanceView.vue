<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { User, Wallet } from '@element-plus/icons-vue'

interface FormState {
  user_name: string
  balance: number | ''
}

const formRef = ref<FormInstance>()
const submitting = ref(false)

const form = reactive<FormState>({
  user_name: '',
  balance: '',
})

const rules = reactive<FormRules<FormState>>({
  user_name: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  balance: [
    { required: true, message: '请输入余额', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (value === '' || value === null || value === undefined) {
          callback(new Error('请输入余额'))
        } else if (!Number.isFinite(Number(value)) || Number(value) < 0) {
          callback(new Error('余额必须为非负数'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
})

const handleSubmit = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      const res = await fetch('/api-balance/merchant_demo_api/api/v1/game/set_balance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_name: form.user_name.trim(),
          balance: Number(form.balance),
        }),
      })
      const data = await res.json().catch(() => null)
      if (data?.code === 200) {
        ElMessage.success('余额设置成功')
      } else {
        ElMessage.error(data?.message ?? `设置失败 (code: ${data?.code})`)
      }
    } catch (err) {
      ElMessage.error(err instanceof Error ? err.message : '请求失败')
    } finally {
      submitting.value = false
    }
  })
}

const handleReset = (formEl: FormInstance | undefined) => {
  form.user_name = ''
  form.balance = ''
  formEl?.clearValidate()
}
</script>

<template>
  <main class="page">
    <div class="card">
      <header class="card__header">
        <h1 class="card__title">设置余额</h1>
        <p class="card__subtitle">填写用户名与目标余额后提交</p>
      </header>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        size="large"
        @submit.prevent="handleSubmit(formRef)"
      >
        <el-form-item label="用户名" prop="user_name">
          <el-input
            v-model="form.user_name"
            placeholder="请输入用户名"
            clearable
            :prefix-icon="User"
          />
        </el-form-item>

        <el-form-item label="余额" prop="balance">
          <el-input-number
            v-model="form.balance"
            placeholder="请输入余额"
            :min="0"
            :precision="0"
            :controls="false"
            style="width: 100%"
          >
            <template #prefix>
              <el-icon><Wallet /></el-icon>
            </template>
          </el-input-number>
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

.card__actions :deep(.el-form-item__content) {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
