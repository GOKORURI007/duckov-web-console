import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { CommandInfo } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * 切换指定ID的模态对话框的显示状态
 * @param id - 要切换的对话框元素的ID
 */
export function toggleModal(id: string) {
  const dialog = document.getElementById(id) as HTMLDialogElement

  // 如果对话框已打开则关闭，否则显示对话框并聚焦
  if (dialog.open) {
    dialog.close()
  } else {
    dialog.showModal()
    dialog.focus() // 防止浏览器自动聚焦到关闭按钮
  }
}


/**
 * 计算两个字符串之间的 Levenshtein 距离（编辑距离）
 * @param a - 第一个字符串
 * @param b - 第二个字符串
 * @returns 两个字符串之间的编辑距离
 */
export const levenshteinDistance = (a: string, b: string): number => {
  if (a.length === 0) return b.length
  if (b.length === 0) return a.length

  const matrix = Array(b.length + 1)
    .fill(null)
    .map(() => Array(a.length + 1).fill(null))

  for (let i = 0; i <= a.length; i++) {
    matrix[0][i] = i
  }

  for (let j = 0; j <= b.length; j++) {
    matrix[j][0] = j
  }

  for (let j = 1; j <= b.length; j++) {
    for (let i = 1; i <= a.length; i++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1, // 插入
        matrix[j - 1][i] + 1, // 删除
        matrix[j - 1][i - 1] + cost, // 替换
      )
    }
  }

  console.log(`${a}-${b} 编辑距离: ${matrix[b.length][a.length]}`)
  return matrix[b.length][a.length] // 添加这一行
}


/**
 * 获取可用命令列表的工具函数
 * @param httpAddr - 服务器地址
 * @returns 命令信息数组的 Promise
 */
export const fetchAvailableCommands = async (httpAddr: string): Promise<CommandInfo[]> => {
  try {
    const response = await fetch(`http://${httpAddr}/api/get-available-cmd`)
    console.log(`get cmd from ${httpAddr}/api/get-available-cmd`)
    if (!response.ok) return []
    return await response.json()
  } catch (error) {
    console.error('获取可用命令失败:', error)
    return []
  }
}


