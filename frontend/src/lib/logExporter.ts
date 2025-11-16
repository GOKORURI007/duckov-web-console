import { saveAs } from 'file-saver'
import type { ExportRange, LogInfo } from '@/types'


/**
 * 导出日志为 TXT 格式
 * @param logs - 日志数组
 * @param filename - 文件名，默认为'logs.txt'
 */
export const exportToTxt = (logs: LogInfo[], filename: string = 'logs.txt'): void => {
  const content = logs.map((log) => log.content.replace(/\n/g, '\n  ')).join('\n')
  const blob = new Blob([content], {type: 'text/plain;charset=utf-8'})
  saveAs(blob, filename)
}

/**
 * 导出日志为 JSON 格式
 * @param logs - 日志数组
 * @param filename - 文件名，默认为'logs.json'
 */
export const exportToJson = (logs: LogInfo[], filename: string = 'logs.json'): void => {
  const exportData = logs.map((log, index) => ({
    id: log.id,
    index: index,
    level: log.level.toString(),
    content: log.content,
  }))

  const content = JSON.stringify(exportData, null, 2)
  const blob = new Blob([content], {type: 'application/json;charset=utf-8'})
  saveAs(blob, filename)
}

/**
 * 根据导出选项获取要导出的日志
 * @param logs - 所有日志
 * @param filteredLogIndex - 过滤后的日志索引
 * @param exportRange - 导出范围
 * @param startIndex - 导出范围起始索引
 * @param endIndex - 导出范围结束索引
 * @returns 要导出的日志
 */
export const getLogsToExport = (
  logs: LogInfo[],
  filteredLogIndex: number[],
  exportRange: ExportRange,
  startIndex: number,
  endIndex: number): LogInfo[] => {
  const filteredLogs = logs.filter((_, index) => filteredLogIndex.includes(index))

  switch (exportRange) {
    case 'all':
      return logs
    case 'filtered':
      return filteredLogs
    case 'customRange':
      if (startIndex && endIndex) {
        return filteredLogs.slice(startIndex - 1, endIndex)
      }
      return filteredLogs
    default:
      return filteredLogs
  }
}
