import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

// 中文翻译
const zhResources = {
  translation: {
    // 通用
    'common': {
      'Appearance': '外观设置',
      'settings': '设置',
      'menu': '菜单',
      'send': '发送',
      'help': '帮助',
      'about': '关于',
      'export': '导出日志',
      'clearLog': '清空日志',
      'clearMem': '清理内存',
      'connect': '连接',
      'disconnect': '断开连接',
      'cancel': '取消',
      'save': '保存',
      'confirm': '确认',
      'language': '语言',
      'theme': '主题',
      'light': '浅色',
      'dark': '深色',
    },

    // 主界面
    'app': {
      'title': 'Mod Console',
      'connected': '已连接',
      'disconnected': '未连接',
      'memoryUsage': '内存使用',
      'logs': '日志',
      'noLogs': '暂无日志',
      'noMatches': '无匹配结果',
      'commandPlaceholder': '> 输入命令回车',
      'filterPlaceholder': '输入关键词过滤日志 (支持 &, | 操作符, 按 ESC 清空)',
      'addFilter': '添加',
      'quickFilters': '快捷选项',
      'regex': '正则',
      'caseSensitive': '区分大小写',
      'wholeWord': '全词匹配',
    },

    // 日志级别
    'logLevel': {
      'CMD': '命令',
      'INFO': '信息',
      'WARNING': '警告',
      'ERROR': '错误',
      'DEBUG': '调试',
    },

    // 导出对话框
    'export': {
      'title': '导出日志',
      'exportRange': '导出范围',
      'filtered': '当前过滤结果',
      'all': '全部日志',
      'customRange': '指定范围',
      'format': '导出格式',
      'txt': 'TXT',
      'json': 'JSON',
      'startIndex': '起始位置',
      'endIndex': '结束位置',
      'exporting': '导出中...',
      'export': '导出',
    },

    // 连接配置
    'connection': {
      'title': '连接配置',
      'url': 'WebSocket 地址',
      'placeholder': 'ws://localhost:9528/log',
    },

    // 快捷键
    'shortcuts': {
      'clearLogs': '清空日志',
      'focusFilter': '聚焦过滤框',
      'exportLogs': '导出日志',
      'toggleConnection': '切换连接状态',
    },
  },
}

// 英文翻译
const enResources = {
  translation: {
    // 通用
    'common': {
      'send': 'Send',
      'Appearance': 'Appearance',
      'settings': 'Settings',
      'menu': 'Menu',
      'help': 'Help',
      'about': 'About',
      'export': 'Export',
      'clearLog': 'Clear Log',
      'clearMem': 'Shrink Memory',
      'connect': 'Connect',
      'disconnect': 'Disconnect',
      'cancel': 'Cancel',
      'save': 'Save',
      'confirm': 'Confirm',
      'language': 'Language',
      'theme': 'Theme',
      'light': 'Light',
      'dark': 'Dark',
    },

    // 主界面
    'app': {
      'title': 'Mod Console',
      'connected': 'Connected',
      'disconnected': 'Disconnected',
      'memoryUsage': 'Memory Usage',
      'logs': 'Logs',
      'noLogs': 'No logs available',
      'noMatches': 'No matches found',
      'commandPlaceholder': '> Enter command and press Enter',
      'filterPlaceholder': 'Enter keywords to filter logs (supports &, | operators, press ESC to clear)',
      'addFilter': 'Add',
      'quickFilters': 'Quick Filters',
      'regex': 'Regex',
      'caseSensitive': 'Case Sensitive',
      'wholeWord': 'Whole Word',
    },

    // 日志级别
    'logLevel': {
      'CMD': 'CMD',
      'INFO': 'INFO',
      'WARNING': 'WARNING',
      'ERROR': 'ERROR',
      'DEBUG': 'DEBUG',
    },

    // 导出对话框
    'export': {
      'title': 'Export Logs',
      'exportRange': 'Export Range',
      'filtered': 'Current Filtered Results',
      'all': 'All Logs',
      'customRange': 'Custom Range',
      'format': 'Export Format',
      'txt': 'TXT',
      'json': 'JSON',
      'startIndex': 'Start Index',
      'endIndex': 'End Index',
      'exporting': 'Exporting...',
      'export': 'Export',
    },

    // 连接配置
    'connection': {
      'title': 'Connection Settings',
      'url': 'WebSocket URL',
      'placeholder': 'ws://localhost:9528/log',
    },

    // 快捷键
    'shortcuts': {
      'clearLogs': 'Clear Logs',
      'focusFilter': 'Focus Filter',
      'exportLogs': 'Export Logs',
      'toggleConnection': 'Toggle Connection',
    },
  },
}

i18n
  .use(initReactI18next)
  .init({
    resources: {
      zh: zhResources,
      en: enResources,
    },
    lng: 'zh', // 默认语言
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // 不转义 HTML
    },
  })

export default i18n
