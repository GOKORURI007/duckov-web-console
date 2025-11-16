import { Wifi, WifiOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { ComponentPropsWithRef, FC } from 'react'
import { Flex } from '@/components/layout/Flex.tsx'
import { useAtom } from 'jotai'
import { cn } from '@/lib/utils.ts'
import { isConnectedAtom } from '@/StateStore.ts'

const ConnectionStatus: FC<ComponentPropsWithRef<'div'>> = ({className, ...props}) => {
  const {t} = useTranslation()
  const [isConnected] = useAtom(isConnectedAtom)
  return (
    <Flex
      className={cn('items-center h-6 gap-1 px-2 py-1 rounded text-sm',
        'cursor-pointer hover:opacity-80 transition-opacity',
        isConnected ? ' bg-green-500 dark:bg-green-600 text-success-content' : 'bg-error text-error-content',
        className)}
      {...props}
      onClick={() => console.log('click connection status')}
    >

      {isConnected ? <Wifi className="size-4"/> : <WifiOff className="size-4"/>}
      {isConnected ? t('app.connected') : t('app.disconnected')}
    </Flex>
  )
}

export default ConnectionStatus