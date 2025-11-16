import React from 'react'
import { getLevelColorBgTransparent, getLevelColorFg, getLevelIcon } from '@/lib/log-parser.ts'
import type { LogInfo } from '@/types'
import { cn } from '@/lib/utils.ts'


const LogItem: React.FC<LogItemProps> = ({log, index}) => {
  // 处理换行符，将 \n 转换为 <br> 标签
  const formatContent = (content: string): React.ReactElement[] => {
    return content.split('\n').map((line, lineIndex) => (
      <React.Fragment key={lineIndex}>
        {line}
        {lineIndex < content.split('\n').length - 1 && <br/>}
      </React.Fragment>
    ))
  }

  return (
    <div className={cn(getLevelColorFg(log.level),
      getLevelColorBgTransparent(log.level),
      'text-sm leading-relaxed flex gap-2 items-start log-entry py-0.5')}>
      <span className="text-base-content/50 flex-shrink-0 w-12 text-right select-none">#{index + 1}</span>
      <div className="flex-shrink-0 mt-0.5 select-none">{getLevelIcon(log.level)}</div>
      <span className="break-all whitespace-pre-wrap">{formatContent(log.content)}</span>
    </div>
  )
}

interface LogItemProps {
  log: LogInfo
  index: number
}

export default React.memo(LogItem) // 使用 React.memo 优化性能