import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { currentDataRoot } from './host'

export const APP_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
export const SERVER_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const PUBLIC_SAMPLE_DIR = path.resolve('public', 'samples')
export const env = {
  llmTimeoutSec: 120,
  ocrTimeoutSec: 25,
  feynmanTemplateVersion: process.env.FEYNMAN_TEMPLATE_VERSION?.trim() || 'feynman-tpl-2.0.0',
  pdfTemplateVersion: 'tpl-1.0.0',
  pdfRenderVersion: 'pdf-render-1.0.0',
  /**
   * 题库数据文件（公共资产，不按学生分作用域）。
   * 默认落在仓库内 `assets/bank/`，随代码一起分发，换机器不再退回 8 道演示题；
   * 部署时可用 BANK_FILE 指向任意绝对路径（备份/导入/作业日志仍写 data/bank/）。
   */
  bankFile: path.resolve(APP_ROOT, process.env.BANK_FILE?.trim() || path.join('assets', 'bank', 'questions.json')),
  /** 题库后台管理令牌；未配置时 /api/admin/bank/* 返回 503 */
  adminToken: process.env.ADMIN_TOKEN?.trim() || '',
  /** 应用挂载基址：题图 URL 前缀。宿主默认挂在 /v4，可用 BASE_PATH 覆盖 */
  basePath: process.env.BASE_PATH?.trim() || '/v4',
  /** 题库后台接口前缀 */
  adminApiPrefix: process.env.ADMIN_API_PREFIX?.trim() || '/api/admin',
  bankBackupDir: path.resolve(APP_ROOT, process.env.BANK_BACKUP_DIR?.trim() || path.join('data', 'bank', 'backups')),
  bankImportDir: path.resolve(APP_ROOT, process.env.BANK_IMPORT_DIR?.trim() || path.join('data', 'bank', 'inbox')),
  bankJobDir: path.resolve(APP_ROOT, process.env.BANK_JOB_DIR?.trim() || path.join('data', 'bank')),
  bankMaxImportMb: Number(process.env.MAX_IMPORT_MB ?? 50) || 50,
  bankMaxImportCount: Number(process.env.MAX_IMPORT_COUNT ?? 5000) || 5000,
  bankBackupKeep: Number(process.env.BACKUP_KEEP ?? 10) || 10,
}
export function ensureDirs(directory: string) {
  for (const name of ['', 'uploads', 'tasks', 'samples', 'pdf', 'audio', 'batches']) {
    fs.mkdirSync(path.join(directory, name), { recursive: true })
  }
}
export function getUploadDir(): string {
  return path.join(currentDataRoot(), 'uploads')
}
