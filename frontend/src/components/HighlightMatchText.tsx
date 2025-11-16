import type { RangeTuple } from 'fuse.js'
import type { ComponentPropsWithoutRef, FC } from 'react'
import { cn } from '@/lib/utils.ts'

interface HighlightMatchTextProps extends ComponentPropsWithoutRef<'span'> {
  text: string
  matches: readonly RangeTuple[] | undefined
}

export const HighlightMatchText:FC<HighlightMatchTextProps> = ({text, matches}) => {
  if (!matches || matches.length === 0) return text

  // 直接使用传入的匹配索引数组
  const indices = matches
  if (indices.length === 0) return text

  // 构建高亮的 JSX 元素
  const highlighted = []
  let lastIndex = 0

  indices.forEach(([start, end], i) => {
    // 添加匹配前的文本
    if (start > lastIndex) {
      highlighted.push(<span className={cn('text-base-content/80')}
                             key={`before-${i}`}>{text.slice(lastIndex, start)}</span>)
    }

    // 添加高亮的匹配文本
    highlighted.push(
      <span key={`match-${i}`} className={cn('font-bold', 'text-blue-500')}>
      {text.slice(start, end + 1)}
      </span>,
    )
    lastIndex = end + 1
  })

  // 添加最后剩余的文本
  if (lastIndex < text.length) {
    highlighted.push(<span className={cn('text-base-content/80')} key="last">{text.slice(lastIndex)}</span>)
  }

  return highlighted
}

export default HighlightMatchText