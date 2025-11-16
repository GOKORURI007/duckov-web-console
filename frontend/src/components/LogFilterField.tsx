import { CaseSensitive, ChevronDown, CircleMinus, CirclePlus, Regex, Search, WholeWord } from 'lucide-react'
import React, { useEffect } from 'react'
import { cn } from '@/lib/utils.ts'
import { useTranslation } from 'react-i18next'

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

import { Separator } from '@/components/ui/separator'
import { Center } from '@/components/layout/Center.tsx'
import { atom, useAtom, useAtomValue, useSetAtom } from 'jotai'
import {
  caseSensitiveAtom,
  isComposingAtom,
  logTxtFilterAtom,
  matchWholeWordAtom,
  quickFiltersAtom,
  showQuickFiltersAtom,
  suggestQuickFiltersAtom,
  useRegexAtom,
} from '@/StateStore.ts'
import { mergeRefs } from 'react-merge-refs'
import { useHotkeys } from 'react-hotkeys-hook'
import { KeyCode } from '@/lib/keycode.ts'
import type { OptionsOrDependencyArray } from 'react-hotkeys-hook/packages/react-hotkeys-hook/dist/types'
import { useFilterSuggestion } from '@/hooks/useTextFilter.ts'
import type { FuseResult } from 'fuse.js'
import { Flex } from '@/components/layout/Flex.tsx'
import HighlightMatchText from '@/components/HighlightMatchText.tsx'


const suggestFilterIndexAtom = atom(0)
const isTypeByHumanAtom = atom(true)

/** 只写原子，添加命令到历史记录状态 */
const addQuickFilterAtom = atom(null, (_, set, value: string) => {
  set(
    quickFiltersAtom,
    (prev) => (prev[0] === value) ? prev : [value, ...prev],
  )
})

/** 快捷键配置选项 */
const hotKeyOptions: OptionsOrDependencyArray = {
  enableOnFormTags: ['input'],
  enableOnContentEditable: true,
  preventDefault: true,
}

/** 设置快捷键 */
const useHotKeyBindings = () => {
  const suggestQuickFilters = useAtomValue(suggestQuickFiltersAtom)
  const isComposing = useAtomValue(isComposingAtom)
  const [inputValue, setInputValue] = useAtom(logTxtFilterAtom)
  const addQuickFilter = useSetAtom(addQuickFilterAtom)
  const [typeByHuman, setTypeByHuman] = useAtom(isTypeByHumanAtom)
  const [isSuggestVis, setIsSuggestVis] = useAtom(showQuickFiltersAtom)
  const [suggestIndex, setSuggestIndex] = useAtom(suggestFilterIndexAtom)

  const inputRefs = [
    useHotkeys<HTMLInputElement>(KeyCode.Escape, () => {
      setInputValue('')
      setSuggestIndex(0)
      setIsSuggestVis(false)
    }, {...hotKeyOptions}),

    useHotkeys<HTMLInputElement>(KeyCode.Enter, () => {
      if (inputValue.length === 0 || isComposing) return
      addQuickFilter(inputValue)
      setSuggestIndex(0)
      setIsSuggestVis(false)
      addQuickFilter(inputValue)
    }, {...hotKeyOptions}),

    useHotkeys<HTMLInputElement>(KeyCode.Tab, () => {
      if (!isSuggestVis) return
      const result = suggestQuickFilters[suggestIndex]
      setInputValue(result.item)
      setSuggestIndex(0)
      setTypeByHuman(false)
    }, {...hotKeyOptions}),

    useHotkeys<HTMLInputElement>(KeyCode.ArrowUp, () => {
      if (isSuggestVis && typeByHuman) {
        setSuggestIndex((suggestIndex + 1) % suggestQuickFilters.length)
        return
      }
    }, {...hotKeyOptions}),

    useHotkeys<HTMLInputElement>(KeyCode.ArrowDown, () => {
      if (isSuggestVis && typeByHuman) {
        setSuggestIndex((suggestIndex - 1 + suggestQuickFilters.length) % suggestQuickFilters.length)
        return
      }
    }, {...hotKeyOptions}),
  ]
  // 明确返回 RefObject 类型
  return mergeRefs(inputRefs) as React.RefObject<HTMLInputElement>
}

/** 控制是否弹出补全窗口 */
const useSuggestPopupVisibility = () => {
  const inputValue = useAtomValue(logTxtFilterAtom)
  const isComposing = useAtomValue(isComposingAtom)
  const filteredCmd = useAtomValue(suggestQuickFiltersAtom)
  const setIsCmdSuggestVis = useSetAtom(showQuickFiltersAtom)
  useEffect(() => {
    const shouldShow = filteredCmd.length > 0 && inputValue.length > 0 && !isComposing
    setIsCmdSuggestVis(shouldShow)
  }, [filteredCmd, inputValue, isComposing, setIsCmdSuggestVis])
}

const LogFilterField: React.FC = () => {
  const {t} = useTranslation()
  const suggestQuickFilters = useAtomValue(suggestQuickFiltersAtom)
  const setIsComposing = useSetAtom(isComposingAtom)
  const setTypeByHuman = useSetAtom(isTypeByHumanAtom)
  const addQuickFilter = useSetAtom(addQuickFilterAtom)
  const [useRegex, setUseRegex] = useAtom(useRegexAtom)
  const [inputValue, setInputValue] = useAtom(logTxtFilterAtom)
  const [quickFilters, setQuickFilters] = useAtom(quickFiltersAtom)
  const [caseSensitive, setCaseSensitive] = useAtom(caseSensitiveAtom)
  const [matchWholeWord, setMatchWholeWord] = useAtom(matchWholeWordAtom)
  const [suggestIndex, setSuggestIndex] = useAtom(suggestFilterIndexAtom)
  const [showQuickFilters, setShowQuickFilters] = useAtom(showQuickFiltersAtom)

  const inputRef = useHotKeyBindings()

  useSuggestPopupVisibility()
  useFilterSuggestion(inputValue)

  const toggleQuickFilters = (): void => {
    if (quickFilters.length === 0) return
    setShowQuickFilters(!showQuickFilters)
  }

  /**
   * 处理输入框值变化事件
   * @param e - 输入框变更事件对象
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setInputValue(newValue)

    /** 只在必要时更新自动补全状态 */
    // if (newValue.length === 0) {
    //   setShowQuickFilters(false)
    // }
  }

  /** 处理键盘按下事件，判断是否为人类输入 */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (['Tab', 'Enter', 'Escape', 'ArrowUp', 'ArrowDown', 'ArrowRight'].includes(e.key)) {
      return
    }
    setTypeByHuman(true)
  }

  const addOrRemoveQuickFilters = () => {
    if (quickFilters.includes(inputValue)) {
      setQuickFilters(quickFilters.filter(item => item !== inputValue))
    } else {
      addQuickFilter(inputValue)
    }
  }

  /**
   * 处理输入法组合开始事件
   */
  const handleCompositionStart = () => {
    setIsComposing(true)
    setShowQuickFilters(false) // 输入法激活时隐藏自动补全
  }

  /**
   * 处理输入法组合结束事件
   */
  const handleCompositionEnd = () => setIsComposing(false)

  return (
    <Center className={cn('w-full px-4 py-3 mb-1', 'bg-base-200 border-b-1 border-base-100')}>
      <div className="relative flex-1">
        {/* 搜索图标 */}
        <Search className={cn(
          'absolute left-3 top-1/2 transform -translate-y-1/2',
          'text-muted-foreground size-4')}
        />
        {/* 输入框 */}
        <input
          id="log-filter-input"
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => handleInputChange(e)}
          onKeyDown={handleKeyDown}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          placeholder={t('app.filterPlaceholder')}
          className={cn('w-full pl-10 pr-52 py-2',
            'border-1 border-base-content/50 rounded-sm',
            'bg-base-200',
            'text-base-content placeholder-base-content/50',
            'focus:outline-none focus:bg-base-100')}
        />
        <div
          id="filter-input-end-container"
          className={cn('absolute inset-y-0 end-3 my-2 gap-x-3 ml-3',
            'inline-flex bg-transparent items-center justify-between')}>
          {/* 过滤选项切换按钮 */}
          <ToggleGroup
            className={cn('inline-flex items-center justify-center gap-x-2 bg-transparent')}
            type="multiple"
          >
            <ToggleGroupItem
              className={cn('flex items-center justify-center size-7 rounded min-w-0 px-0',
                'bg-transparent text-base-content cursor-pointer',
                'hover:bg-primary/50 hover:text-primary-content',
                'data-[state=on]:bg-primary data-[state=on]:text-primary-content')}
              aria-label={t('app.regex')}
              value="left"
              onClick={() => setUseRegex(!useRegex)}
            >
              <Regex className="size-4" aria-hidden="true"/>
            </ToggleGroupItem>
            <ToggleGroupItem
              className={cn('flex items-center justify-center size-7 rounded min-w-0 px-0',
                'bg-transparent text-base-content cursor-pointer',
                'hover:bg-primary/50 hover:text-primary-content',
                'data-[state=on]:bg-primary data-[state=on]:text-primary-content')}
              aria-label={t('app.caseSensitive')}
              value="caseSensitive"
              onClick={() => setCaseSensitive(!caseSensitive)}
            >
              <CaseSensitive className="size-4" aria-hidden="true"/>
            </ToggleGroupItem>
            <ToggleGroupItem
              className={cn('flex items-center justify-center size-7 rounded min-w-0 px-0',
                'bg-transparent text-base-content cursor-pointer',
                'hover:bg-primary/50 hover:text-primary-content',
                'data-[state=on]:bg-primary data-[state=on]:text-primary-content')}
              aria-label={t('app.matchWholeWord')}
              value="matchWholeWord"
              onClick={() => setMatchWholeWord(!matchWholeWord)}
            >
              <WholeWord className="size-4" aria-hidden="true"/>
            </ToggleGroupItem>
          </ToggleGroup>
          <Separator
            className="bg-base-content h-4"
            orientation="vertical"/>
          <Center className="gap-1">
            {/* 添加至快捷筛选按钮 */}
            <label
              className={cn('swap swap-rotate rounded-sm',
                'p-0 size-7', quickFilters.includes(inputValue) ? 'swap-active' : '',
                'bg-transparent text-base-content',
                'hover:bg-primary/50 hover:text-primary-content',
              )}
              onClick={addOrRemoveQuickFilters}
              aria-expanded={quickFilters.includes(inputValue)}
              aria-label={quickFilters.includes(inputValue) ? 'Close menu' : 'Open menu'}
            >
              <CirclePlus className={cn('swap-off', 'size-4')}/>
              <CircleMinus className={cn('swap-on', 'size-4')}/>
            </label>
            {/* 快捷选项菜单开关按钮 */}
            <label
              className={cn('swap swap-rotate rounded-sm',
                'p-0 size-7', showQuickFilters ? 'swap-active' : '',
                'bg-transparent text-base-content',
                'hover:bg-primary/50 hover:text-primary-content',
              )}
              onClick={toggleQuickFilters}
              aria-expanded={showQuickFilters}
              aria-label={showQuickFilters ? 'Close menu' : 'Open menu'}
            >
              <ChevronDown
                className={cn('size-4 transition-transform duration-200',
                  'ease-[cubic-bezier(0.68,-0.6,0.32,1.6)]',
                  'group-aria-expanded:rotate-[180deg]')}
                aria-hidden="true"
              />
            </label>
          </Center>
        </div>

        {/* 快捷选项下拉菜单 */}
        <Flex
          className={cn('flex-col',
            'absolute top-full left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-base-100 border',
            'border-neutral-500 rounded-md shadow-lg z-50', showQuickFilters ? '' : 'hidden invisible')}
          onKeyDown={() => console.log('keydown in filter selector')}
        >
          {showQuickFilters && suggestQuickFilters.map((result: FuseResult<string>, index: number) => {
            return (
              <div
                key={result.item}
                className={`px-3 py-2 cursor-pointer text-sm ${index === suggestIndex && 'bg-accent/20'}`}
                onClick={() => {
                  setInputValue(result.item)
                  setShowQuickFilters(false)
                  setSuggestIndex(0)
                  inputRef?.current?.focus()
                }}
                onMouseEnter={() => setSuggestIndex(index)}
              >
                <HighlightMatchText text={result.item}
                                    matches={result.matches ? result.matches[0].indices : undefined}/>
              </div>
            )
          })}
        </Flex>
      </div>
    </Center>
  )
}

export default LogFilterField