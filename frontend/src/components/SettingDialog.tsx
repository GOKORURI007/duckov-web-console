import { cn } from '@/lib/utils.ts'
import { X } from 'lucide-react'
import { Flex } from '@/components/layout/Flex.tsx'
import React, { useState } from 'react'

export const SettingDialog = () => {
  return (
    <dialog id="setting-dialog" className={cn('modal')}>
      <Flex className={cn('modal-box', 'flex-col justify-center items-start',
        'w-400', 'gap-3')}>
        <form method="dialog">
          {/* if there is a button in form, it will close the modal */}
          <button
            className={cn('modal-backdrop',
              'btn btn-sm btn-circle btn-ghost',
              'flex justify-center items-center',
              'absolute right-2 top-2',
              'text-base-content',
              'hover:bg-error hover:text-error-content')}>
            <X className={cn('size-4')}/>
          </button>
        </form>
        <UISetting/>
        <LinkSetting/>
      </Flex>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  )
}

const UISetting = () => {
  const [fontSize, setFontSize] = useState(14) // 默认字体大小

  return (
    <div className="flex flex-col gap-8 w-full">
      <fieldset className="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4 gap-8">
        <legend className="fieldset-legend">UI Settings</legend>

        <Flex className={cn('justify-between', 'gap-8')}>
          <Flex className={cn('flex-col', 'grow')}>
            <label className="label ml-2">Theme</label>
            <select defaultValue="dark" className="select select-ghost">
              <option>dark</option>
              <option>light</option>
            </select>
          </Flex>

          <Flex className={cn('flex-col', 'grow')}>
            <label className="label ml-2">Language</label>
            <select defaultValue="简体中文" className="select select-ghost">
              <option> 简体中文</option>
              <option>English</option>
            </select>
          </Flex>
        </Flex>

        <Flex className={cn('flex-col', 'grow', 'gap-2')}>
          <label className="label ml-2">Log Font Size</label>
          <div className={cn('tooltip tooltip-top', 'w-full grow')} data-tip={`${fontSize}px`}>
            <input
              type="range"
              className="mx-1 w-full"
              min={8}
              max={28}
              value={fontSize}
              onChange={(e) => setFontSize(parseInt(e.target.value))}
            />
          </div>
          <label className="label ml-2">Preview</label>
          <div className="border border-white/20 rounded p-3">
            <div
              style={{
                fontSize: `${fontSize}px`,
              }}
              className="text-foreground select-none"
            >
              这是一段示例文本，用于预览日志字体效果。
            </div>
          </div>
        </Flex>
      </fieldset>
    </div>
  )
}

const LinkSetting = () => {
  // TODO: 添加链接 Path 设置
  return (
    <div className="flex flex-col gap-8 w-full">
      <fieldset className="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4 gap-4">
        <legend className="fieldset-legend">Link Settings</legend>
        <Flex className={cn('justify-between', 'gap-8')}>
          <Flex className={cn('flex-col', 'grow')}>
            <label className="label ml-2">Http Address</label>
            <input type={'text'} className={cn('input', 'focus:outline-none', 'm-1')} required={true}
                   placeholder={'127.0.0.1'}/>
          </Flex>

          <Flex className={cn('flex-col', 'grow')}>
            <label className="label ml-2">Port</label>
            <input type="number" className="input focus:outline-none m-1" required placeholder="1~65535"
                   min="1" max="65535"/>
          </Flex>
        </Flex>
        <Flex className={cn('justify-between', 'gap-8')}>
          <Flex className={cn('flex-col', 'grow')}>
            <label className="label ml-2">Websocket Address</label>
            <input type={'text'} className={cn('input', 'focus:outline-none', 'm-1')} required={true}
                   placeholder={'127.0.0.1'}/>
          </Flex>

          <Flex className={cn('flex-col', 'grow', 'h-fit')}>
            <label className="label ml-2">Port</label>
            <input type="number" className="input focus:outline-none m-1" required placeholder="1~65535"
                   min="1" max="65535"/>
          </Flex>
        </Flex>
      </fieldset>
    </div>
  )
}