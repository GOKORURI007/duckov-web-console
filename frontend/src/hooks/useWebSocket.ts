import { useCallback, useEffect, useRef } from 'react'
import { useAtomValue, useSetAtom } from 'jotai'
import { isConnectedAtom, logAtom, logBufferRef, logIdRef, pushLogAtom, ws } from '@/StateStore.ts'
import { websocketAddressAtom } from '@/SettingStore.ts'
import { parseLogLevel } from '@/lib/log-parser.ts'
import type { LogInfo } from '@/types'

export const useWebSocket = () => {
  const log = useAtomValue(logAtom)
  const url = useAtomValue(websocketAddressAtom)
  const pushLog = useSetAtom(pushLogAtom)
  const setIsConnected = useSetAtom(isConnectedAtom)
  const rafId = useRef<number | null>(null)

  const logRef = useRef(log)

  const flush = useCallback(() => {
    if (!logRef.current || logBufferRef.current!.length === 0) return
    pushLog(logBufferRef.current!)
    logBufferRef.current!.length = 0           // 清空缓冲区
  }, [pushLog])

  // const flushRef = useRef(flush)
  const scheduleFlush = useCallback(() => {
    if (rafId.current !== null) return     // 已预定帧，跳过
    rafId.current = requestAnimationFrame(() => {
      flush()
      rafId.current = null                 // 解锁，允许再次预定
    })
  }, [flush])


  const connectWebSocket = useCallback(() => {
    try {
      ws.current = new WebSocket(`ws://${url}`)
      console.log(ws.current)
      console.log(`WebSocket 连接中... ws://${url}`)

      ws.current.onopen = () => {
        console.log('WebSocket onopen')
        pushLog({id: logIdRef.current!++, level: 'CMD', content: 'WebSocket 已连接'})
        console.log('WebSocket 已连接')
        setIsConnected(true)
      }

      ws.current.onmessage = (event: MessageEvent) => {
        console.log('WebSocket onmessage', event.data)
        const logItem: LogInfo = {
          id: logIdRef.current!++,
          level: parseLogLevel(event.data),
          content: event.data,
        }

        // 将消息添加到队列
        logBufferRef.current!.push(logItem)

        scheduleFlush()
      }

      ws.current.onclose = () => {
        pushLog({id: logIdRef.current!++, level: 'ERROR', content: 'WebSocket 已断开'})
        setIsConnected(false)
        // 自动重连
        setTimeout(() => {
          if (ws.current?.readyState === WebSocket.CLOSED) {
            pushLog({id: logIdRef.current!++, level: 'ERROR', content: 'WebSocket 连接错误，正在尝试重新连接...'})
            connectWebSocket()
          }
        }, 3000)
      }

      ws.current.onerror = () => {
        setIsConnected(false)
      }

    } catch (error: unknown) {
      console.error(error)
      pushLog({id: logIdRef.current!++, level: 'ERROR', content: 'WebSocket 连接错误'})
      setIsConnected(false)
    }
  }, [pushLog, scheduleFlush, setIsConnected, url])

  useEffect(() => {
    console.log('useWebSocket useEffect')
    connectWebSocket()

    return () => {
      // 清理函数
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current)
      }

      if (ws.current) {
        ws.current.close()
      }
    }
  }, [connectWebSocket])
}