import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode;
  fallback?: ReactNode;          // 允许自定义回退 UI
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
  override state: State = {hasError: false}

  static getDerivedStateFromError(error: Error): State {
    // 更新 state 使下一次渲染显示降级 UI
    return {hasError: true, error}
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // 这里可以上报日志（Sentry、阿里 SLB 等）
    console.error('[ErrorBoundary]', error, errorInfo)
  }

  reset = () => this.setState({hasError: false, error: undefined})

  override render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="p-4 text-red-700 bg-red-50 rounded">
          <p className="font-bold">出错了</p>
          <pre className="mt-2 text-sm">{this.state.error?.message}</pre>
          <button className="mt-3 px-3 py-1 text-xs btn" onClick={this.reset}>
            重试
          </button>
        </div>
      )
    }
    return this.props.children
  }
}