import React, { type ComponentPropsWithRef, type FC } from 'react'
import { cn } from '@/lib/utils.ts'
import { useTranslation } from 'react-i18next'
import { atom, useAtom } from 'jotai'
import { Flex } from '@/components/layout/Flex.tsx'
import type { LogLevel } from '@/types'
import { getLevelColorBg, getLevelIcon } from '@/lib/log-parser.ts'
import { selectedLogLevelsAtom } from '@/StateStore.ts'


const toggleSelectLevelsAtom = atom(null, (get, set, value: LogLevel) => {
  if (get(selectedLogLevelsAtom).includes(value)) {
    set(selectedLogLevelsAtom, get(selectedLogLevelsAtom).filter(l => l !== value))
  } else {
    set(selectedLogLevelsAtom, [...get(selectedLogLevelsAtom), value])
  }
  console.log(`Toggle log level: ${value}\nSelected levels are ${get(selectedLogLevelsAtom)}`)
})

const LogFilterBtnGroup: FC<ComponentPropsWithRef<'div'>> = ({className, ...props}) => {
  const {t} = useTranslation()
  const [selectedLevels] = useAtom(selectedLogLevelsAtom)
  const [, toggleLogLevel] = useAtom(toggleSelectLevelsAtom)

  return (
    <Flex className={cn('gap-2 h-6', className)} {...props}>
      {
        (['DEBUG', 'INFO', 'WARNING', 'ERROR', 'CMD'] as const).map((level: LogLevel) => (
          <button
            key={level}
            onClick={() => toggleLogLevel(level)}
            className={cn(
              'flex items-center rounded text-sm',
              'cursor-pointer',
              getLevelColorBg(level),
            )}
          >
            <div
              className={cn('flex items-center justify-center gap-2 px-3 py-1 rounded',
                'transition-colors',
                selectedLevels.includes(level)
                  ? 'bg-transparent text-black hover:bg-black/20'
                  : 'bg-black/50 text-black/50',
              )}>
              {getLevelIcon(level, className = cn(selectedLevels.includes(level) ? 'text-base-content' : 'text-base-content/50'))}
              <span
                className={cn('flex text-center content-center leading-0',
                  selectedLevels.includes(level) ? 'text-base-content' : 'text-base-content/50')}>{t(`logLevel.${level}`)}</span>
            </div>
          </button>
        ))
      }
    </Flex>
  )
}

export default LogFilterBtnGroup