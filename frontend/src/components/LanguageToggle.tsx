import React from 'react'
import { useTranslation } from 'react-i18next'
import { Center } from '@/components/layout/Center.tsx'

type SupportedLanguage = 'zh' | 'en';

const LanguageToggle: React.FC = () => {
  const {i18n} = useTranslation()
  const toggleLanguage = (): void => {
    const newLang: SupportedLanguage = i18n.language === 'zh' ? 'en' : 'zh'
    i18n.changeLanguage(newLang).then(r => console.log(`change to ${r.name}`))
  }

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>): void => {
    event.preventDefault()
    toggleLanguage()
  }

  return (
    <Center
      className="tooltip tooltip-bottom tooltip-neutral cursor-pointer"
      data-tip={i18n.language === 'zh' ? 'English' : '中文'}>
      <button
        onClick={handleClick}
        className="flex items-center justify-center size-9 gap-2 bg-background text-secondary-foreground rounded hover:bg-primary/50  hover:text-primary-content transition-colors cursor-pointer"
        type="button"
      >
        <span>{i18n.language === 'zh' ? '中' : 'EN'}</span>
      </button>
    </Center>
  )
}

export default LanguageToggle