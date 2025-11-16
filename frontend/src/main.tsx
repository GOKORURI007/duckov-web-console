import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { createRootRoute, createRoute, createRouter, Outlet, RouterProvider } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './lib/i18n.ts'
import { HotkeysProvider } from 'react-hotkeys-hook'
import ErrorBoundary from '@/lib/ErrorBoundary.tsx'
import { DevTools } from 'jotai-devtools'
import { Flex } from '@/components/layout/Flex.tsx' // 导入 i18n 配置

const queryClient = new QueryClient()

const rootRoute = createRootRoute({
  component: () => (
    <Flex>
      <DevTools/>
      <HotkeysProvider initiallyActiveScopes={['global', 'main']}>
        <QueryClientProvider client={queryClient}>
          <Outlet/>
          <TanStackRouterDevtools/>
        </QueryClientProvider>
      </HotkeysProvider>
    </Flex>
  ),
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: function Index() {
    return (
      <App/>
    )
  },
})

const routeTree = rootRoute.addChildren([indexRoute])

const router = createRouter({routeTree})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}


createRoot(document.getElementById('root')!).render(
  // <StrictMode>
  <ErrorBoundary>
    <RouterProvider router={router}/>
  </ErrorBoundary>,
  // </StrictMode>,
)
