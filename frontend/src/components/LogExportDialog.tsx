import React from 'react'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils.ts'
import { Flex } from '@/components/layout/Flex.tsx'
import { Center } from '@/components/layout/Center.tsx'
import { atom, useAtom, useAtomValue } from 'jotai'
import { exportToJson, exportToTxt, getLogsToExport } from '@/lib/logExporter.ts'
import { filteredLogIndexAtom, logAtom } from '@/StateStore.ts'
import type { ExportRange, ExportType } from '@/types'

const exportRangeAtom = atom<ExportRange>('filtered')
const exportTypeAtom = atom<ExportType>('txt')
const exportStartIndexAtom = atom<number>(1)
const exportEndIndexAtom = atom<number>(1)

const LogExportDialog: React.FC = () => {
  const {t} = useTranslation()
  const [exportRange, setExportRange] = useAtom(exportRangeAtom)
  const [exportType, setExportType] = useAtom(exportTypeAtom)
  const log = useAtomValue(logAtom)
  const filteredLogIndex = useAtomValue(filteredLogIndexAtom)
  const [exportStartIndex, setExportStartIndex] = useAtom(exportStartIndexAtom)
  const [exportEndIndex, setExportEndIndex] = useAtom(exportEndIndexAtom)


  const handleExportClick = () => {
    console.log('exportRange', exportRange)
    console.log('exportType', exportType)
    console.log('exportStartIndex', exportStartIndex)
    console.log('exportEndIndex', exportEndIndex)
    const logsToExport = getLogsToExport(log, filteredLogIndex,
      exportRange,
      exportStartIndex,
      exportEndIndex,
    )
    if (exportType === 'txt') {
      exportToTxt(logsToExport)
    } else {
      exportToJson(logsToExport)
    }
  }

  return (
    <dialog id="log-export-dialog" className={cn('modal')}>
      <Flex className={cn('modal-box', 'flex-col justify-center items-start',
        'w-100', 'gap-5')}>
        <Center className={cn('w-full', 'justify-between')}>
          <h1 className={cn('text-xl', 'font-bold')}>{t('export.title')}</h1>
          <form method="dialog">
            {/* if there is a button in form, it will close the modal */}
            <button
              className={cn('modal-backdrop',
                'btn btn-sm btn-circle btn-ghost',
                'flex justify-center items-center',
                'text-base-content',
                'hover:bg-error hover:text-error-content')}>
              <X className={cn('size-4')}/>
            </button>
          </form>
        </Center>

        {/* 导出范围 */}
        <Flex className="flex-col w-full gap-2">
          <legend className="text-sm font-bold">{t('export.exportRange')}</legend>
          <Flex className="flex-col w-full gap-2 px-2">
            <label className={cn('flex items-center gap-2', 'text-sm')}>
              <input
                type="radio"
                name="radio-export-range"
                className="radio-md"
                checked={exportRange === 'filtered'}
                onChange={() => setExportRange('filtered')}
              />
              {t('export.filtered')}
            </label>

            <label className={cn('flex items-center gap-2', 'text-sm')}>
              <input
                type="radio"
                name="radio-export-range"
                className="radio-sm"
                checked={exportRange === 'all'}
                onChange={() => setExportRange('all')}
              />
              {t('export.all')}
            </label>

            <label className={cn('flex items-center gap-2', 'text-sm')}>
              <input
                type="radio"
                name="radio-export-range"
                className="radio-sm"
                checked={exportRange === 'customRange'}
                onChange={() => setExportRange('customRange')}
              />
              {t('export.customRange')}
            </label>

            {(exportRange === 'customRange') &&
              <Flex className={cn('gap-3 items-center mt-2')}>
                <Flex className={cn('flex-col gap-1', 'grow')}>
                  <label className="label text-sm text-base-content">{t('export.startIndex')}</label>
                  <input type="number" className="input input-sm focus:outline-none "
                         required
                         defaultValue={1}
                         placeholder="1"
                         min={1}
                         max={exportEndIndex}
                         onChange={(e) => {
                           setExportStartIndex(parseInt(e.target.value))
                         }}
                  />
                </Flex>
                <Flex className={cn('flex-col gap-1', 'grow')}>
                  <label className="label text-sm text-base-content">{t('export.endIndex')}</label>
                  <input type="number" className="input input-sm focus:outline-none"
                         required
                         defaultValue={filteredLogIndex.length}
                         placeholder={filteredLogIndex.length.toString()}
                         min={1}
                         max={filteredLogIndex.length}
                         onChange={(e) => {
                           setExportEndIndex(parseInt(e.target.value))
                         }}
                  />
                </Flex>
              </Flex>
            }
          </Flex>
        </Flex>

        {/* 导出类型 */}
        <Flex className="flex-col w-full gap-2">
          <legend className="text-sm font-bold">{t('export.format')}</legend>
          <Flex className="w-full gap-8 px-2">
            <label className={cn('flex items-center gap-2', 'text-sm')}>
              <input type="radio" name="radio-export-format" className="radio-md"
                     checked={exportType === 'txt'}
                     onChange={() => setExportType('txt')}/>
              {t('export.txt')}
            </label>

            <label className={cn('flex items-center gap-2', 'text-sm')}>
              <input type="radio" name="radio-export-format" className="radio-sm"
                     checked={exportType === 'json'}
                     onChange={() => setExportType('json')}
              />
              {t('export.json')}
            </label>
          </Flex>
        </Flex>

        {/* Dialog 按钮 */}
        <form className="flex w-full gap-3 justify-between" method={'dialog'}>
          <button className={cn('btn btn-outline', 'grow')}>{t('common.cancel')}</button>
          <button className={cn('btn btn-primary', 'grow')}
                  onClick={handleExportClick}
          >
            {t('export.export')}
          </button>
        </form>
      </Flex>

      {/* 点击外部关闭 */}
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  )
}

export default LogExportDialog