/**
 * @module CmdInput
 * @description 命令输入组件，提供命令输入、自动补全、历史记录等功能
 * @state httpAddr - http 服务器地址
 * @state cmdHistory - 命令历史记录
 * @state filteredCmd - 命令过滤结果
 * @state historyIdx - 命令历史记录索引
 * @state typeByHuman - 是否手动输入
 * @state selectedIndex - 推荐命令记录选中索引
 * @state isComposing - 是否正在用输入法输入
 * @state ghostText - 历史命令自动补全提示
 * @state inputValue - 输入框当前值
 * @state isCmdSuggestVis - 是否显示命令建议
 * @state availableCommands - 可用命令列表
 * */
import React, { type ComponentPropsWithRef, type FC, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { atom, useAtom, useAtomValue, useSetAtom } from 'jotai'
import { cn, fetchAvailableCommands } from '@/lib/utils.ts'
import { Command, SendHorizontal } from 'lucide-react'
import { Flex } from '@/components/layout/Flex.tsx'
import { Center } from '@/components/layout/Center.tsx'
import { useHotkeys } from 'react-hotkeys-hook'
import { KeyCode } from '@/lib/keycode.ts'
import {
  availableCmdAtom,
  filteredCmdAtom,
  isCmdSuggestVisAtom,
  isComposingAtom,
  isTypeByHumanAtom,
  logIdRef,
  pushLogAtom,
  ws,
} from '@/StateStore.ts'
import { httpAddrAtom } from '@/SettingStore.ts'
import { useCommandSuggestion } from '@/hooks/useTextFilter.ts'
import type { OptionsOrDependencyArray } from 'react-hotkeys-hook/packages/react-hotkeys-hook/dist/types'
import type { FuseResult } from 'fuse.js'
import type { CommandInfo } from '@/types'
import HighlightMatchText from '@/components/HighlightMatchText.tsx'
import { mergeRefs } from 'react-merge-refs'
import { Box } from '@/components/layout/Box.tsx'


/** 存储输入框当前值的状态原子 */
const inputValueAtom = atom('')

/** 存储输入框幽灵文本（自动补全提示）的状态原子 */
const ghostTextAtom = atom('')

/** 存储命令历史记录的状态原子 */
const cmdHistoryAtom = atom<string[]>([])

/** 存储命令历史记录索引的状态原子 */
const historyIdxAtom = atom(-1)

/** 存储命令建议选择索引的状态原子 */
const suggestCmdIndexAtom = atom(0)

/** 只写原子，添加命令到历史记录状态 */
const addCommandHistoryAtom = atom(null, (_, set, value: string) => {
  set(
    cmdHistoryAtom,
    (prev) => (prev[0] === value) ? prev : [value, ...prev],
  )
})

/** 命令发送状态原子 */
const sendMessageAtom = atom(null, (get, set, value: string) => {
  set(pushLogAtom, {
    id: logIdRef.current!++,
    level: 'CMD',
    content: `> ${value}`,
  })
  ws.current?.send(`cmd ${value}`)
})

/** 快捷键配置选项 */
const hotKeyOptions: OptionsOrDependencyArray = {
  enableOnFormTags: ['input'],
  enableOnContentEditable: true,
  preventDefault: true,
}

/** 设置快捷键 */
const useHotKeyBindings = () => {
  const cmdHistory = useAtomValue(cmdHistoryAtom)
  const sendMessage = useSetAtom(sendMessageAtom)
  const filteredCmd = useAtomValue(filteredCmdAtom)
  const isComposing = useAtomValue(isComposingAtom)
  const [ghostText, setGhostText] = useAtom(ghostTextAtom)
  const [historyIdx, setHistoryIdx] = useAtom(historyIdxAtom)
  const [inputValue, setInputValue] = useAtom(inputValueAtom)
  const addCommandHistory = useSetAtom(addCommandHistoryAtom)
  const [typeByHuman, setTypeByHuman] = useAtom(isTypeByHumanAtom)
  const [isCmdSuggestVis, setIsCmdSuggestVis] = useAtom(isCmdSuggestVisAtom)
  const [suggestCmdIndex, setSuggestCmdIndexAtom] = useAtom(suggestCmdIndexAtom)

  const inputRefs = [
    useHotkeys<HTMLInputElement>(KeyCode.Escape, () => {
      setInputValue('')
      setGhostText('')
      setHistoryIdx(-1)
      setSuggestCmdIndexAtom(0)
      setIsCmdSuggestVis(false)
    }, {...hotKeyOptions}),

    useHotkeys<HTMLInputElement>(KeyCode.Enter, () => {
      if (inputValue.length === 0 || isComposing) return
      addCommandHistory(inputValue)
      setInputValue('')
      setGhostText('')
      setHistoryIdx(-1)
      setSuggestCmdIndexAtom(0)
      setIsCmdSuggestVis(false)
      sendMessage(inputValue)
    }, {...hotKeyOptions}),

    useHotkeys<HTMLInputElement>(KeyCode.Tab, () => {
      if (!isCmdSuggestVis) return
      const result = filteredCmd[suggestCmdIndex]
      setInputValue(result.item.Name)
      setSuggestCmdIndexAtom(0)
      setTypeByHuman(false)
    }, {...hotKeyOptions}),

    useHotkeys<HTMLInputElement>(KeyCode.ArrowUp, () => {
      if (isCmdSuggestVis && typeByHuman) {
        setSuggestCmdIndexAtom((suggestCmdIndex + 1) % filteredCmd.length)
        return
      }
      if (!cmdHistory.length) return
      const newIndex = Math.min(cmdHistory.length - 1, historyIdx + 1)
      setHistoryIdx(newIndex)
      setInputValue(cmdHistory[newIndex])
      setTypeByHuman(false)
    }, {...hotKeyOptions}),

    useHotkeys<HTMLInputElement>(KeyCode.ArrowDown, () => {
      if (isCmdSuggestVis && typeByHuman) {
        setSuggestCmdIndexAtom((suggestCmdIndex - 1 + filteredCmd.length) % filteredCmd.length)
        return
      }
      if (!cmdHistory.length) return
      const newIndex = Math.max(0, historyIdx - 1)
      setHistoryIdx(newIndex)
      setInputValue(cmdHistory[newIndex])
      setTypeByHuman(false)
    }, {...hotKeyOptions}),

    useHotkeys<HTMLInputElement>(KeyCode.ArrowRight, (e) => {
        console.log('press arrow right')
        // 检查光标是否在文本末尾
        const input = e.target as HTMLInputElement
        // 光标不在末尾或没有 ghostText，不处理该事件
        if (input.selectionStart !== input.value.length || ghostText.length === 0) return
        setInputValue(ghostText)
        setGhostText('')
        setSuggestCmdIndexAtom(0)
      }, {
        enableOnFormTags: ['input'],
        preventDefault: false,
        enabled: !isComposing,
      },
    ),
  ]
  // 明确返回 RefObject 类型
  return mergeRefs(inputRefs) as React.RefObject<HTMLInputElement>
}

/** 获取可用命令列表 */
const useUpdateAvailableCommands = () => {
  const [httpAddr] = useAtom(httpAddrAtom)
  const [availableCommands, setAvailableCommands] = useAtom(availableCmdAtom)
  useEffect(() => {
    let isMounted = true
    if (availableCommands.length === 0) {
      fetchAvailableCommands(httpAddr).then(commands => {
        if (isMounted) {
          setAvailableCommands(commands)
        }
      })
    }
    return () => {
      isMounted = false
    }
  }, [httpAddr, availableCommands, setAvailableCommands])
}

/** 控制是否弹出补全窗口 */
const useSuggestPopupVisibility = () => {
  const inputValue = useAtomValue(inputValueAtom)
  const isComposing = useAtomValue(isComposingAtom)
  const filteredCmd = useAtomValue(filteredCmdAtom)
  const setIsCmdSuggestVis = useSetAtom(isCmdSuggestVisAtom)
  useEffect(() => {
    const shouldShow = filteredCmd.length > 0 && inputValue.length > 0 && !isComposing
    setIsCmdSuggestVis(shouldShow)
  }, [filteredCmd, inputValue, isComposing, setIsCmdSuggestVis])
}

/** 更新幽灵文本（输入建议）*/
const useUpdateGhostText = () => {
  const setGhostText = useSetAtom(ghostTextAtom)
  const inputValue = useAtomValue(inputValueAtom)
  const cmdHistory = useAtomValue(cmdHistoryAtom)

  useEffect(() => {
    if (inputValue.length === 0) {
      setGhostText('')
      return
    }

    const matchingHistory = cmdHistory
      .filter(item => item.startsWith(inputValue) && item !== inputValue)
      .sort((a, b) => a.length - b.length)

    setGhostText(matchingHistory[0] || '')
  }, [inputValue, cmdHistory, setGhostText])
}

/** 命令输入组件入口 */
const CmdInput: FC<ComponentPropsWithRef<'div'>> = ({className, ...props}) => {
  const {t} = useTranslation()
  const filteredCmd = useAtomValue(filteredCmdAtom)
  const setIsComposing = useSetAtom(isComposingAtom)
  const setTypeByHuman = useSetAtom(isTypeByHumanAtom)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [ghostText, setGhostText] = useAtom(ghostTextAtom)
  const [inputValue, setInputValue] = useAtom(inputValueAtom)
  const [isCmdSuggestVis, setIsCmdSuggestVis] = useAtom(isCmdSuggestVisAtom)

  let inputRef = useRef<HTMLInputElement | null>(null)
  inputRef = useHotKeyBindings()
  useUpdateAvailableCommands()
  useSuggestPopupVisibility()
  useUpdateGhostText()
  useCommandSuggestion(inputValue)

  const [maxNameLen, maxOwnerLen] = useMemo(
    () => {
      const nameLen = Math.max(...filteredCmd.map(r => r.item.Name.length))
      const ownerLen = Math.max(...filteredCmd.map(r => r.item.Owner.length))
      return [nameLen + 1, ownerLen + 1]
    },
    [filteredCmd],
  )

  /** 处理键盘按下事件，判断是否为人类输入 */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (['Tab', 'Enter', 'Escape', 'ArrowUp', 'ArrowDown', 'ArrowRight'].includes(e.key)) {
      return
    }
    setTypeByHuman(true)
  }

  /** 处理输入框值变化事件   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setInputValue(newValue)

    // 只在必要时更新自动补全状态
    if (newValue.length === 0) {
      setIsCmdSuggestVis(false)
      setGhostText('')
    }
  }

  /** 处理输入法组合开始事件   */
  const handleCompositionStart = () => {
    setIsComposing(true)
    setIsCmdSuggestVis(false) // 输入法激活时隐藏自动补全
  }

  /** 处理输入法组合结束事件   */
  const handleCompositionEnd = () => setIsComposing(false)


  return (
    <Center className={cn('px-4 py-3', className)}
            {...props}>
      <Center className="relative flex-1 border-1 border-base-content/50 rounded-sm">

        {/* 命令输入框 */}
        <Flex
          className={cn('relative input w-full h-10', 'border-0 has-focus:!border-0 has-focus:!ring-0 has-focus:!outline-none',
            'bg-base-200 has-focus:bg-base-100', 'text-[16px] font-mono')}>

          <Command className={cn('absolute left-3', 'size-6 stroke-1 text-base-content/75')}/>

          {/* Ghost Text */}
          <Flex className={cn('absolute left-0 top-0', 'items-center', 'h-full ml-12',
            'pointer-events-none bg-transparent',
          )}>
            {/* 第一个 span 用于占位调整第二个 span 的位置，第二个 span 为 ghost text，显示要补全的内容 */}
            <span className="text-transparent whitespace-pre">{inputValue}</span>
            <span className="text-base-content/50 whitespace-pre">
              {ghostText.slice(inputValue.length, ghostText.length)}
            </span>
          </Flex>

          <input
            id="cmd-input"
            className={cn('h-full mx-9', 'grow focus:outline-none text-base-content')}
            ref={inputRef}
            type="text"
            placeholder={t('app.commandPlaceholder')}
            value={inputValue}
            onChange={e => handleInputChange(e)}
            onKeyDown={e => handleKeyDown(e)}
            onCompositionStart={handleCompositionStart}
            onCompositionEnd={handleCompositionEnd}
          />

          <div className={cn('tooltip tooltip-top', 'absolute right-3')} data-tip={t('common.send')}>
            <button
              className={cn('size-8', 'btn btn-circle rounded-md btn-ghost', 'bg-transparent hover:bg-primary/50')}
              onClick={() => {
                console.log(`send ${inputValue}`)
              }}>
              <SendHorizontal className={cn('size-6 stroke-1', 'text-base-content z-50')}/>
            </button>
          </div>
        </Flex>


        {/* 自动补全弹出框 */}
        <Flex
          className={cn('flex-col-reverse',
            'absolute bottom-full left-0 right-0 mb-1 max-h-48 overflow-y-auto bg-base-100 border',
            'border-neutral-500 rounded-md shadow-lg z-50', isCmdSuggestVis ? '' : 'hidden invisible')}
          onKeyDown={() => console.log('keydown in autocomplete cmd')}
        >
          {
            isCmdSuggestVis && filteredCmd.map((result: FuseResult<CommandInfo>, index: number) => {
              return (
                <Box
                  key={result.item.Name}
                  className={cn(
                    'grid',
                    'gap-5 px-3 py-2 cursor-pointer text-sm',
                    index === selectedIndex && 'bg-accent/20',
                  )}
                  style={{gridTemplateColumns: `min(${maxNameLen}ch, 60%) min(${maxOwnerLen}ch, 30%) 1fr`}}
                  onClick={() => {
                    setInputValue(result.item.Name)
                    setIsCmdSuggestVis(false)
                    setSelectedIndex(0)
                    inputRef?.current?.focus()
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <Flex className={cn('justify-start items-center')}>
                    <HighlightMatchText text={result.item.Name}
                                        matches={result.matches ? result.matches[0].indices : undefined}/>
                  </Flex>
                  <Flex className={cn('text-base-content/50 truncate')}>
                    {result.item.Owner}
                  </Flex>
                  <Flex className={cn('justify-end truncate')}>
                    {result.item.Description}
                  </Flex>
                </Box>
              )
            })}
        </Flex>
      </Center>
    </Center>
  )
}


export default CmdInput