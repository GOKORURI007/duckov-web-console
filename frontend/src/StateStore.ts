import { atom } from 'jotai'
import type { CommandInfo, LogInfo, LogLevel } from '@/types'
import type { FuseResult } from 'fuse.js'
import { createRef } from 'react'
import { maxLogCountAtom } from '@/SettingStore.ts'

/**
 * 主题相关状态状态
 * @atom isDarkTheme - 是否为暗色主题
 * @atom theme - 当前主题
 * */
export const isDarkThemeAtom = atom((get) => get(themeAtom) === 'darkcus')
export const themeAtom = atom<string>(document.documentElement.dataset.theme ?? 'darkcus')

/**
 * 输入状态相关状态
 * @atom isComposing - 是否正在使用输入法
 * @atom isTypeByHuman - 是否手动输入
 * */
export const isComposingAtom = atom(false)
export const isTypeByHumanAtom = atom(true)

/**
 * 命令建议相关状态
 * @atom isCmdSuggestVis - 是否显示命令建议
 * @atom availableCmd - 可用命令列表
 * @atom filteredCmd - 过滤后的命令列表
 * @atom filteredTxt - 过滤后的文本列表
 * */
export const isCmdSuggestVisAtom = atom(false)
export const availableCmdAtom = atom<CommandInfo[]>([])
export const filteredCmdAtom = atom<FuseResult<CommandInfo> []>([])
export const filteredTxtAtom = atom<FuseResult<string>[]>([])

/**
 * 网络连接相关状态
 * @ref ws - WebSocket 实例
 * @atom isConnected - 是否已连接
 * */
export const ws = createRef<WebSocket | null>()
export const isConnectedAtom = atom(false)

/**
 * Filter 相关原子
 * @atom useRegex - 是否使用正则表达式进行过滤
 * @atom lastFilteredIndex - 最后一次过滤的索引
 * @atom caseSensitive - 是否区分大小写
 * @atom matchWholeWord - 是否匹配单词边界
 * @atom showQuickFilters - 是否显示快速过滤下拉菜单
 * @atom logTxtFilter - 日志文本过滤文本
 * @atom quickFilters - 快速过滤列表
 * @atom suggestQuickFilters - 快速过滤建议列表
 * @atom selectedLogLevels - 选中的日志级别
 * */
export const useRegexAtom = atom(false)
export const lastFilteredIndexAtom = atom(0)
export const caseSensitiveAtom = atom(false)
export const matchWholeWordAtom = atom(false)
export const showQuickFiltersAtom = atom(false)
export const logTxtFilterAtom = atom<string>('')
export const quickFiltersAtom = atom<string[]>([])
export const suggestQuickFiltersAtom = atom<FuseResult<string>[]>([])
export const selectedLogLevelsAtom = atom<LogLevel[]>(['INFO', 'WARNING', 'ERROR', 'DEBUG', 'CMD'])

/**
 * Log 相关状态状态
 * @ref logId - 日志 ID
 * @ref logBuffer - 日志缓冲区
 * @atom log - 日志列表
 * @atom clearLog - 清空日志
 * @atom pushLog - 添加日志
 * @atom filteredLogIndex - 过滤后的日志索引
 * */
export const logIdRef = (() => {
  const ref = createRef<number>()
  ref.current = 0
  return ref
})()
export const logBufferRef = (() => {
  const ref = createRef<LogInfo[]>()
  ref.current = [] as LogInfo[]
  return ref
})()
export const logAtom = atom<LogInfo[]>([])
export const clearLogAtom = atom(null, (_get, set) => {
  set(logAtom, [])
})
export const pushLogAtom = atom(
  null,
  (get, set, batch: LogInfo | LogInfo[]) => {
    set(logAtom, (prev) => {
      const arr = Array.isArray(batch) ? batch : [batch] // 统一成数组
      if (prev.length + arr.length > get(maxLogCountAtom)) {
        const drop = prev.length + arr.length - get(maxLogCountAtom)
        prev = prev.slice(drop)          // 丢头保尾
      }
      return [...prev, ...arr]            // 一次展开
    })
  },
)
export const filteredLogIndexAtom = atom(get => {
  const log = get(logAtom)
  const filterText = get(logTxtFilterAtom)
  const useRegex = get(useRegexAtom)
  const matchWholeWord = get(matchWholeWordAtom)
  const caseSensitive = get(caseSensitiveAtom)
  const selectedLevels = get(selectedLogLevelsAtom)
  const lastIndex = get(lastFilteredIndexAtom)

  // 如果没有过滤文本，返回所有日志索引
  if (!filterText) {
    return log.slice(lastIndex)
      .map((_, index) => index)
      .filter(index => selectedLevels.includes(log[index].level))
  }

  // 创建正则表达式用于匹配
  let regex: RegExp | null = null
  if (useRegex) {
    try {
      regex = new RegExp(
        matchWholeWord ? `\\b${filterText}\\b` : filterText,
        caseSensitive ? 'g' : 'gi',
      )
    } catch {
      // 正则表达式无效，不匹配任何内容
      return []
    }
  } else {
    // 普通文本匹配
    const escapedText = filterText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    regex = new RegExp(
      matchWholeWord ? `\\b${escapedText}\\b` : escapedText,
      caseSensitive ? 'g' : 'gi',
    )
  }

  // 过滤日志
  const filteredIndices: number[] = []
  for (let i = 0; i < log.length; i++) {
    // 首先检查日志级别是否被选中
    if (!(selectedLevels.includes(log[i].level))) continue
    // 然后检查文本是否匹配
    if (regex && (log[i].content.search(regex) !== -1)) {
      filteredIndices.push(i)
    }
  }

  return filteredIndices
})

