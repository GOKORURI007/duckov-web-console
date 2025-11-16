import { type FC } from 'react'
import { useTranslation } from 'react-i18next'
import LogFilterBtnGroup from '@/components/LogFilterBtnGroup.tsx'
import ThemeToggle from '@/components/ThemeToggle.tsx'
import LanguageToggle from '@/components/LanguageToggle.tsx'
import { cn } from '@/lib/utils.ts'
import ConnectionStatus from '@/components/ConnectionStatus.tsx'
import { Flex } from '@/components/layout/Flex.tsx'
import { Center } from '@/components/layout/Center.tsx'
import SettingMenu from '@/components/SettingMenu.tsx'

const Header: FC = () => {
  const {t} = useTranslation()

  return (
    <Flex as={'header'}
          className={cn('navbar', 'justify-between', 'w-full h-14 min-h-0', 'px-3', 'bg-base-200 shadow-sm')}>
      <Flex className={cn('navbar-start', 'items-center', 'w-auto gap-5')}>
        <h1 className={cn('text-lg font-bold')}>{t('app.title')}</h1>
        <ConnectionStatus/>
      </Flex>
      <Center className={cn('navbar-center')}>
        <LogFilterBtnGroup/>
      </Center>
      <Flex className={cn('navbar-end', 'w-auto gap-3')}>
        <ThemeToggle/>
        <LanguageToggle/>
        <SettingMenu/>
      </Flex>
    </Flex>
  )
}

export default Header