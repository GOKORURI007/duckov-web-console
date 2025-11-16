/**
 * @module SettingMenu
 * @description 设置菜单组件
 * @state {boolean} showMenu - 菜单是否显示
 * */
import React, { type ComponentPropsWithRef, type FC, type RefObject, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, toggleModal } from '@/lib/utils.ts'
import { atom, useAtom, useSetAtom } from 'jotai'
import { Center } from '@/components/layout/Center.tsx'
import { Flex } from '@/components/layout/Flex.tsx'
import { Download, Eraser, Info, Menu, MessageCircleQuestion, Settings, X } from 'lucide-react'
import { Box } from '@/components/layout/Box.tsx'
import { clearLogAtom, logIdRef, pushLogAtom } from '@/StateStore.ts'

const showSettingsMenuAtom = atom(false)

/**
 * 自定义 hook，用于处理点击菜单外部区域时关闭菜单的逻辑
 * @param menuRef - 菜单元素的引用
 * @param buttonRef - 按钮元素的引用
 * @param inputRef - checkbox 输入元素的引用
 */
function useClickOutside(menuRef: RefObject<HTMLDivElement | null>, buttonRef: RefObject<HTMLLabelElement | null>, inputRef: RefObject<HTMLInputElement | null>) {
  const [showMenu, setShowMenu] = useAtom(showSettingsMenuAtom)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showMenu && menuRef.current && inputRef.current && buttonRef) {
        // 如果点击的元素不在菜单和按钮内，则关闭菜单
        if (!menuRef.current.contains(event.target as Node) && !buttonRef.current?.contains(event.target as Node)) {
          inputRef.current.click()
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showMenu, setShowMenu, menuRef, inputRef, buttonRef])
}

/**
 * 设置菜单组件
 * */
const SettingMenu: FC<ComponentPropsWithRef<'div'>> = ({className, ...props}) => {
  const {t} = useTranslation()
  const [showMenu, setShowMenu] = useAtom(showSettingsMenuAtom)
  const menuRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const buttonRef = useRef<HTMLLabelElement>(null)
  const clearLog = useSetAtom(clearLogAtom)
  const pushLog = useSetAtom(pushLogAtom)
  // const logIdRef = useAtomValue(globalLogIdAtom)
  // const inc = useSetAtom(incrementLogIdAtom)
  useClickOutside(menuRef, buttonRef, inputRef)

  return (
    <Center className={cn('relative', className)} {...props}>
      {/* 菜单按钮 */}
      <Center className={'tooltip tooltip-bottom'} data-tip={t('common.menu')}>
        <label ref={buttonRef} className={cn('btn btn-circle rounded-sm swap swap-rotate size-9',
          'hover:bg-primary/50 hover:text-primary-content')}>
          <input ref={inputRef} type="checkbox" onChange={e => setShowMenu(e.target.checked)}/>
          <Menu className={cn('swap-off fill-current', 'size-5')}/>
          <X className={cn('swap-on fill-current', 'size-5')}/>
        </label>
      </Center>

      {/* 菜单选项 */}
      <div ref={menuRef} tabIndex={0} className={cn('absolute flex flex-col', 'right-0 top-full mt-1',
        'z-1 w-52 p-2 gap-1', 'bg-base-100 rounded-box shadow-sm'
        , showMenu ? 'visible' : 'invisible')}>

        <MenuItem
          icon={<Download className={cn('size-5')}/>}
          label={t('common.export')}
          shortcut={['ctrl', 'e']}
          onClick={() => toggleModal('log-export-dialog')}
        />

        <MenuItem
          icon={<Eraser className={cn('size-5')}/>}
          label={t('common.clearLog')}
          shortcut={['ctrl', 'l']}
          onClick={() => {
            clearLog()
          }}
        />

        <MenuItem
          icon={<Settings className={cn('size-5')}/>}
          label={t('common.settings')}
          shortcut={['ctrl', 'd']}
          onClick={() => toggleModal('setting-dialog')}
        />

        <div className="divider my-1"></div>

        <MenuItem
          icon={<MessageCircleQuestion className={cn('size-5')}/>}
          label={t('common.help')}
          shortcut={['F9']}
          onClick={() => {
            pushLog({
              id: logIdRef.current!++,
              level: 'CMD',
              content: '帮助信息: 使用Ctrl+L清空日志，Ctrl+F聚焦过滤框，Ctrl+E导出日志，Ctrl+D切换连接状态',
            })
          }}
        />
        <MenuItem
          icon={<Info className={cn('size-5')}/>}
          label={t('common.about')}
          shortcut={['F10']}
          onClick={() => {
            pushLog({
              id: logIdRef.current!++,
              level: 'CMD',
              content: 'Web Console v1.0.0 - 一个现代化的控制台应用',
            })
          }}
        />
      </div>
    </Center>
  )
}


/**
 * 菜单项组件
 * @param icon - 菜单项图标
 * @param label - 菜单项标签
 * @param shortcut - 菜单项快捷键
 * @param onClick - 点击菜单项的回调函数
 */
const MenuItem: FC<{
  icon: React.ReactNode;
  label: string;
  shortcut?: string[];
  onClick?: () => void;
}> = ({icon, label, shortcut, onClick}) => {
  return (
    <Box
      className={cn(
        'btn btn-ghost rounded-md',
        'grid grid-cols-[auto_1fr_auto]',
        'items-center justify-center',
        'gap-4 px-2',
        'hover:bg-white/10',
      )}
      onClick={onClick}
    >
      <Center className={cn('size-6')}>{icon}</Center>
      <div className={cn('w-fit', 'text-nowrap')}>{label}</div>
      {shortcut && (
        <Flex className={cn('text-nowrap')}>
          {shortcut.map((key, index) => (
            <kbd key={index} className="kbd kbd-xs">
              {key}
            </kbd>
          ))}
        </Flex>
      )}
    </Box>
  )
}


export default SettingMenu
