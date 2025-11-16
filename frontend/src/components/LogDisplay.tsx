import React from 'react'
import LogItem from './LogItem.tsx'
import { useTranslation } from 'react-i18next'
import { useAtomValue } from 'jotai'
import { filteredLogIndexAtom, filteredTxtAtom, logAtom, selectedLogLevelsAtom } from '@/StateStore.ts'
import { Virtuoso } from 'react-virtuoso'
import { cn } from '@/lib/utils.ts'
import { Center } from '@/components/layout/Center.tsx'

const LogDisplay: React.FC = () => {
  const {t} = useTranslation()
  const log = useAtomValue(logAtom)
  const logIndex = useAtomValue(filteredLogIndexAtom)
  const filterTxt = useAtomValue(filteredTxtAtom)
  const selectedLevels = useAtomValue(selectedLogLevelsAtom)

  return (
    <>
      {logIndex.length > 0 && <Virtuoso
        className={cn('flex-1 bg-base-300', 'select-text', logIndex.length === 0 && 'hidden')}
        increaseViewportBy={{bottom: 200, top: 200}}
        data={logIndex}
        itemContent={(index, data) => {
          const logItem = log[data]
          return <LogItem key={logItem.id} log={logItem} index={index}/>
        }}
        followOutput="auto"
      />}
      {logIndex.length === 0 &&
        <Center className="flex-1">
          <div className="text-center text-base-content/50 py-8">
            {filterTxt || selectedLevels.length < 4 ? t('app.noMatches') : t('app.noLogs')}
          </div>
        </Center>
      }
    </>
  )
}

export default LogDisplay