import React from 'react'
import { AlertTriangle, Bug, Command, Info, ShieldAlert } from 'lucide-react'
import type { LogLevel } from '@/types'
import { cn } from '@/lib/utils.ts'

/**
 * 解析日志级别
 * @param {string} content - 日志内容
 * @returns {LogLevel} - 日志级别 (INFO, WARNING, ERROR, DEBUG)
 */
export const parseLogLevel = (content: string): LogLevel => {
  if (!content) return 'INFO'

  if (content.includes('[ERROR]') || content.includes('错误')) {
    return 'ERROR'
  } else if (content.includes('[WARNING]') || content.includes('警告')) {
    return 'WARNING'
  } else if (content.includes('[DEBUG]') || content.includes('调试')) {
    return 'DEBUG'
  } else if (content.includes('[INFO]') || content.includes('信息')) {
    return 'INFO'
  } else if (content.includes('[RETURN]')) {
    return 'CMD'
  }

  return 'INFO' // 默认为INFO级别
}

/**
 * 获取日志级别对应的颜色类名
 * @param {LogLevel} level - 日志级别
 * @returns {string} - Tailwind CSS 颜色类名
 */
export const getLevelColorBg = (level: LogLevel): string => {
  switch (level) {
    case 'CMD':
      return 'bg-cmd-base'
    case 'ERROR':
      return 'bg-error-base'
    case 'WARNING':
      return 'bg-warning-base'
    case 'DEBUG':
      return 'bg-debug-base'
    case 'INFO':
    default:
      return 'bg-info-base'
  }
}

export const getLevelColorBgTransparent = (level: LogLevel): string => {
  switch (level) {
    case 'CMD':
      return 'bg-cmd-base/20'
    case 'ERROR':
      return 'bg-error-base/20'
    case 'WARNING':
      return 'bg-warning-base/20'
    case 'DEBUG':
      return 'bg-debug-base/20'
    case 'INFO':
    default:
      return ''
  }
}

export const getLevelColorFg = (level: LogLevel): string => {
  switch (level) {
    case 'CMD':
      return 'dark:text-cmd-300 text-cmd-800'
    case 'ERROR':
      return 'dark:text-error-300 text-error-800'
    case 'WARNING':
      return 'dark:text-warning-300 text-warning-800'
    case 'DEBUG':
      return 'dark:text-debug-300 text-debug-800'
    case 'INFO':
    default:
      return 'dark:text-info-300 text-info-800'
  }
}

/**
 * 获取日志级别对应的图标
 * @param {LogLevel} level - 日志级别
 * @param className - 图标类名
 * @returns {React.ReactNode} - 图标组件
 */
export const getLevelIcon = (level: LogLevel, className?: string): React.ReactNode => {
  switch (level) {
    case 'CMD':
      return React.createElement(Command, {className: cn('size-4', className)})
    case 'ERROR':
      return React.createElement(ShieldAlert, {className: cn('size-4', className)})
    case 'WARNING':
      return React.createElement(AlertTriangle, {className: cn('size-4', className)})
    case 'DEBUG':
      return React.createElement(Bug, {className: cn('size-4', className)})
    case 'INFO':
    default:
      return React.createElement(Info, {className: cn('size-4', className)})
  }
}

