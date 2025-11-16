import React from 'react'
import { Center } from '@/components/layout/Center.tsx'
import { useHotkeys } from 'react-hotkeys-hook'
import type { OptionsOrDependencyArray } from 'react-hotkeys-hook/packages/react-hotkeys-hook/dist/types'
import LogFilterField from '@/components/LogFilterField.tsx'
import { cn, toggleModal } from '@/lib/utils.ts'
import Header from '@/components/Header.tsx'
import { Flex } from '@/components/layout/Flex.tsx'
import LogDisplay from '@/components/LogDisplay.tsx'
import CmdInput from '@/components/CmdInput.tsx'
import { useWebSocket } from '@/hooks/useWebSocket.ts'
import { useSetAtom } from 'jotai'
import { clearLogAtom } from '@/StateStore.ts'
import { SettingDialog } from '@/components/SettingDialog.tsx'
import LogExportDialog from '@/components/LogExportDialog.tsx'

const hotKeyOptions: OptionsOrDependencyArray = {
  scopes: ['global'],
  enableOnFormTags: ['input'],
  enableOnContentEditable: true,
  preventDefault: true,
}
const App: React.FC = () => {
  const clearLog = useSetAtom(clearLogAtom)
  useHotkeys(`ctrl+l`, () => clearLog(), {...hotKeyOptions})
  useHotkeys(`ctrl+e`, () => toggleModal('log-export-dialog'), {...hotKeyOptions})
  useHotkeys(`ctrl+f`, () => document.getElementById('log-filter-input')?.focus(), {...hotKeyOptions})
  useHotkeys(`ctrl+g`, () => document.getElementById('cmd-input')?.focus(), {...hotKeyOptions})
  useHotkeys(`ctrl+d`, () => toggleModal('setting-dialog'), {...hotKeyOptions})
  useWebSocket()

  return (
    <Center id="app-container" className="w-screen h-screen bg-white dark:bg-black text-base-content select-none">
      <Flex className={cn('w-11/12 h-11/12 border-neutral-500 border-1 rounded-md bg-base-300 p-1',
        'flex-col',
      )}>
        <Header/>
        <LogFilterField/>
        <LogDisplay/>
        <CmdInput/>
        <SettingDialog/>
        <LogExportDialog/>
      </Flex>
    </Center>
  )
}

export default App
