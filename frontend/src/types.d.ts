/**
 * 命令信息接口定义
 * 用于描述系统中命令的基本信息和功能
 */
export interface CommandInfo {
  /** 命令名称 */
  Name: string;
  /** 命令所有者 */
  Owner: string;
  /** 命令描述信息 */
  Description: string;
  /** 命令对应的函数名称 */
  Func: string;
}

export type LogLevel = 'CMD' | 'DEBUG' | 'INFO' | 'WARNING' | 'ERROR';

export type LogInfo = {
  id: number
  content: string
  level: LogLevel
}

export const AvailableTheme = {
  // 默认自定义主题
  lightcus: 'lightcus',
  darkcus: 'darkcus',
} as const

export type AvailableTheme = typeof AvailableTheme[keyof typeof AvailableTheme]

export type ExportRange = 'all' | 'filtered' | 'customRange'
export type ExportType = 'txt' | 'json'