export async function queryUserRtp(
  merchant: string,
  currency: string,
  userId: string,
): Promise<string | null> {
  const key = `user_rtp_${merchant}:${currency}:${userId}`
  const response = await fetch('/merchant_demo_api/api/v1/game/query_redis_key', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key }),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  const body = await response.json().catch(() => null)
  if (body?.code !== 200) throw new Error(body?.message || 'Redis 查询异常')

  const value = body.data?.value
  if (value !== null && typeof value !== 'string') throw new Error('Redis 查询响应格式异常')
  return value
}
