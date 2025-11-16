import { atom } from 'jotai'


/**
 * HTTP 地址原子状态，默认值为'127.0.0.1:9527'
 */
export const httpAddrAtom = atom('127.0.0.1:9527')

/**
 * HTTP 路径原子状态，默认值为''
 */
export const httpPathAtom = atom(
  get => get(httpAddrAtom).split('/')[-1],
  (get, set, newValue: string) => {
    if (newValue === '') return
    set(httpAddrAtom, get(httpIpAtom) + ':' + get(httpPortAtom) + '/' + newValue)
  })

/**
 * HTTP IP 地址原子状态
 *
 * 读取时从 httpAddressAtom 中提取 IP 部分（冒号前的内容）
 * 写入时将新 IP 与当前端口组合后更新 httpAddressAtom
 *
 * @param get - 状态读取函数
 * @param set - 状态设置函数
 * @param newValue - 新的 IP 地址值
 */
export const httpIpAtom = atom(
  get => get(httpAddrAtom).split(':')[0],
  (get, set, newValue: string) => {
    set(httpAddrAtom, newValue + ':' + get(httpPortAtom))
  },
)

/**
 * HTTP 端口原子状态
 *
 * 读取时从 httpAddressAtom 中提取端口部分（冒号后的内容）
 * 写入时将当前 IP 与新端口组合后更新 httpAddressAtom
 *
 * @param get - 状态读取函数
 * @param set - 状态设置函数
 * @param newValue - 新的端口值
 */
export const httpPortAtom = atom(
  get => get(httpAddrAtom).split(':')[1],
  (get, set, newValue: string) => {
    set(httpAddrAtom, get(httpIpAtom) + ':' + newValue)
  })

/**
 * WebSocket 地址原子状态，默认值为'127.0.0.1:9528'
 */
export const websocketAddressAtom = atom('127.0.0.1:9528/ws')

/**
 * WebSocket 路径原子状态，默认值为'/ws'
 */
export const websocketPathAtom = atom(
  get => get(websocketAddressAtom).split('/')[-1],
  (get, set, newValue: string) => {
    if (newValue === '') return
    set(websocketAddressAtom, get(websocketIpAtom) + ':' + get(websocketPortAtom) + '/' + newValue)
  })

/**
 * WebSocket IP 地址原子状态
 *
 * 读取时从 websocketAddressAtom 中提取 IP 部分（冒号前的内容）
 * 写入时将新 IP 与当前端口组合后更新 websocketAddressAtom
 *
 * @param get - 状态读取函数
 * @param set - 状态设置函数
 * @param newValue - 新的 IP 地址值
 */
export const websocketIpAtom = atom(
  get => get(websocketAddressAtom).split(':')[1],
  (get, set, newValue: string) => {
    set(websocketAddressAtom, newValue + ':' + get(websocketPortAtom))
  })

/**
 * WebSocket 端口原子状态
 *
 * 读取时从 websocketAddressAtom 中提取端口部分（冒号后的内容）
 * 写入时将当前 IP 与新端口组合后更新 websocketAddressAtom
 *
 * @param get - 状态读取函数
 * @param set - 状态设置函数
 * @param newValue - 新的端口值
 */
export const websocketPortAtom = atom(
  get => get(websocketAddressAtom).split(':')[2],
  (get, set, newValue: string) => {
    set(websocketAddressAtom, get(websocketIpAtom) + ':' + newValue)
  })

export const maxLogCountAtom = atom(50_000)