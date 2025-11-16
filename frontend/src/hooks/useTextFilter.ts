import { useEffect } from 'react'
import { useAtom } from 'jotai'
import {
  availableCmdAtom,
  filteredCmdAtom,
  isCmdSuggestVisAtom,
  quickFiltersAtom,
  showQuickFiltersAtom,
  suggestQuickFiltersAtom,
} from '@/StateStore.ts'
import Fuse from 'fuse.js'

/**
 * 自定义 hook，用于根据用户输入过滤并设置可用的命令建议
 * @param input - 用户当前输入的字符串，用于过滤匹配的命令
 */
export const useCommandSuggestion = (input: string) => {
  const [availableCommands] = useAtom(availableCmdAtom)
  const [, setFilteredCmd] = useAtom(filteredCmdAtom)
  const [, setIsCmdSuggestVisible] = useAtom(isCmdSuggestVisAtom)
  console.debug(`trigger use command suggestion, input = ${input}, avaCmd.length = ${availableCommands.length}`)
  useEffect(() => {
    // 当可用命令列表为空或输入为空时，不进行过滤操作
    if (availableCommands.length === 0) return
    if (!input.trim()) return

    // 设置模糊搜索规则
    const fuse = new Fuse(availableCommands, {
      keys: ['Name'],
      includeScore: true,
      includeMatches: true,
      threshold: 0.4,
    })
    const result = fuse.search(input).slice(0, 5)  // 只取前5个元素

    // 如果搜索结果为空，则隐藏命令建议
    if (result.length === 0) {
      setIsCmdSuggestVisible(false)
      return
    }
    setFilteredCmd(result)
  }, [availableCommands, input, setFilteredCmd, setIsCmdSuggestVisible])
}


export const useFilterSuggestion = (input: string) => {
  const [quickFilters] = useAtom(quickFiltersAtom)
  const [, setSuggestQuickFilters] = useAtom(suggestQuickFiltersAtom)
  const [, setShowQuickFilters] = useAtom(showQuickFiltersAtom)
  console.debug(`trigger use Filter suggestion, input = ${input}, quickFilters.length = ${quickFilters.length}`)
  useEffect(() => {
    // 当可用命令列表为空或输入为空时，不进行过滤操作
    if (quickFilters.length === 0) return
    if (!input.trim()) return

    // 设置模糊搜索规则
    const fuse = new Fuse(quickFilters, {
      includeScore: true,
      includeMatches: true,
      threshold: 0.4,
    })
    const result = fuse.search(input).slice(0, 5)    // 只取前5个元素

    // 如果搜索结果为空，则隐藏命令建议
    if (result.length === 0) {
      setShowQuickFilters(false)
      return
    }
    setSuggestQuickFilters(result)
  }, [quickFilters, input, setSuggestQuickFilters, setShowQuickFilters])
}