/**
 * 题库（宿主上下文）验收骨架 —— P0 占位。
 *
 * 当前只验证两件事：
 *   1. host-context 能把请求成功 inject 进 Fastify 并拿到 200；
 *   2. 题库现状是内置 8 题（P1 迁移后这里会变成 900+，断言随之调整）。
 *
 * P1 完成后在下方「P1 扩展点」追加：
 *   - 导入后 allQuestions() 数量增长
 *   - /api/admin/bank/stats 可用（ADMIN_TOKEN）
 *   - 回滚后题库恢复原状
 *
 * 运行：pnpm run test:bank:host
 */
import { asStudent } from './lib/host-context'

let pass = 0
let fail = 0

function check(name: string, ok: boolean, detail = '') {
  if (ok) {
    pass++
    console.log('  ✓', name)
  } else {
    fail++
    console.log('  ✗', name, detail)
  }
}

async function main() {
  const result = await asStudent(
    { studentId: 'st_p0_bank', schoolId: 'sch_p0', name: 'P0 题库自检' },
    async (inject) => {
      const meta = await inject<{ bank?: { math_questions?: number } }>('GET', '/api/meta')
      const questions = await inject<{ total?: number; items?: unknown[] }>('GET', '/api/bank/questions')
      const filtered = await inject<{ total?: number }>('GET', '/api/bank/questions?topic=exponential')
      return { meta, questions, filtered }
    },
  )

  console.log('== 宿主上下文注入 ==')
  check('/api/meta 返回 200', result.meta.status === 200, `实际 ${result.meta.status}`)
  check(
    'meta 带题库统计',
    typeof result.meta.data?.bank?.math_questions === 'number',
    JSON.stringify(result.meta.data?.bank ?? null),
  )

  console.log('\n== 题库接口（P1 前基线）==')
  check('/api/bank/questions 返回 200', result.questions.status === 200, `实际 ${result.questions.status}`)
  const total = result.questions.data?.total ?? -1
  check('题目总数可读', total >= 8, `实际 ${total}`)
  check(
    '按 topic 过滤生效',
    (result.filtered.data?.total ?? 0) > 0 && (result.filtered.data?.total ?? 0) <= total,
    `过滤 ${result.filtered.data?.total} / 总数 ${total}`,
  )

  // P1 扩展点：题库导入、stats、回滚断言写在这里

  console.log(`\n结果：通过 ${pass}，失败 ${fail}`)
  console.log('placeholder ok')
  if (fail) process.exit(1)
}

await main()
