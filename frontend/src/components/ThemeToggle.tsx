import { type ComponentPropsWithRef, type FC } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils.ts'
import { atom, useAtom } from 'jotai'
import { Center } from '@/components/layout/Center.tsx'
import { isDarkThemeAtom, themeAtom } from '@/StateStore.ts'
import { Moon, Sun } from 'lucide-react'


const setThemeAtom = atom(null, (_, set, value: string) => {
  set(themeAtom, value)
  document.documentElement.dataset.theme = value
  return value
})

const ThemeToggle: FC<ComponentPropsWithRef<'div'>> = ({className, ...props}) => {
  const {t} = useTranslation()
  const [theme] = useAtom(themeAtom)
  const [, setTheme] = useAtom(setThemeAtom)
  const [isDarkTheme] = useAtom(isDarkThemeAtom)
  return (
    <Center className={cn(
      'size-9 rounded-sm',
      'cursor-pointer',
      'hover:bg-primary/50 hover:text-primary-content transition-colors',
      className)} {...props}>
      <div className={cn('flex tooltip tooltip-bottom tooltip-neutral')}
           data-tip={t('common.theme')}>
        <label className={cn('swap swap-rotate items-center justify-center')}>
          {/* this hidden checkbox controls the state */}
          <input
            type="checkbox"
            className="theme-controller"
            value={theme}
            onClick={() => setTheme(isDarkTheme ? 'lightcus' : 'darkcus')}/>
          {/* sun icon */}
          <Sun className={'swap-off size-5 fill-current'}/>

          {/* moon icon */}
          <Moon className={'swap-on size-5 fill-current'}/>
        </label>
      </div>
    </Center>
  )
}

export default ThemeToggle