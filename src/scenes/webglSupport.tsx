import React from 'react';

export interface WebGLCapabilities {
  supported: boolean;
  isSoftware: boolean;
}

let cachedCapabilities: WebGLCapabilities | null = null;

export function getWebGLCapabilities(forceRefresh = false): WebGLCapabilities {
  if (cachedCapabilities && !forceRefresh) return cachedCapabilities;
  if (typeof document === 'undefined') {
    cachedCapabilities = { supported: false, isSoftware: false };
    return cachedCapabilities;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2', {
        powerPreference: 'high-performance',
      }) as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl', {
        powerPreference: 'high-performance',
      }) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      cachedCapabilities = { supported: false, isSoftware: false };
      return cachedCapabilities;
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    cachedCapabilities = {
      supported: true,
      isSoftware: /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu),
    };
    return cachedCapabilities;
  } catch {
    cachedCapabilities = { supported: false, isSoftware: false };
    return cachedCapabilities;
  }
}

interface CanvasErrorBoundaryProps {
  fallback: React.ReactNode;
  resetKey?: string | number;
  children: React.ReactNode;
}

interface CanvasErrorBoundaryState {
  hasError: boolean;
}

export class CanvasErrorBoundary extends React.Component<
  CanvasErrorBoundaryProps,
  CanvasErrorBoundaryState
> {
  constructor(props: CanvasErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: CanvasErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(error: Error) {
    console.warn('[WebGL] Fallback activated:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
