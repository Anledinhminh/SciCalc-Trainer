import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { useTrainerStore } from '../../store/trainerStore';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected runtime error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[SciCalc-Trainer ErrorBoundary]', error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false, message: '' });
    if (typeof window !== 'undefined') {
      window.location.hash = '';
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let locale: 'vi' | 'en' = 'en';
    try {
      locale = useTrainerStore.getState().locale;
    } catch {
      /* fallback */
    }
    const isVi = locale === 'vi';

    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ backgroundColor: 'var(--bg-app, #0d0f12)', color: 'var(--text-primary, #f2efe9)' }}
      >
        <div
          className="max-w-md w-full rounded-xl border p-6 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface, #13161b)',
            borderColor: 'var(--border-strong, #3e4556)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0 text-[#e85d2a]" aria-hidden="true" />
            <h1 className="font-display text-lg font-semibold">
              {isVi ? 'Đã xảy ra lỗi ngoài ý muốn' : 'Unexpected Error'}
            </h1>
          </div>
          <p className="text-xs leading-relaxed opacity-80">
            {isVi
              ? 'Ứng dụng máy tính SC-X1 gặp trạng thái bất thường. Bấm nút bên dưới để khôi phục sạch bộ nhớ máy tính mà không mất tiến độ đã lưu.'
              : 'The SC-X1 calculator encountered an unexpected state. Click below to cleanly reset calculator memory without losing saved progress.'}
          </p>
          {this.state.message && (
            <pre className="text-[11px] font-mono-tech p-2.5 rounded border overflow-x-auto opacity-75 border-white/10">
              {this.state.message}
            </pre>
          )}
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold text-white bg-[#e85d2a] hover:opacity-90 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isVi ? 'Khôi phục SC-X1' : 'Reload Application'}
          </button>
        </div>
      </div>
    );
  }
}
