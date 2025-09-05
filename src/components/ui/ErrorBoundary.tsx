'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo
    });

    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // In production, you might want to log to an error reporting service
    if (process.env.NODE_ENV === 'production') {
      // Example: logErrorToService(error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4" role="alert">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-red-600" aria-hidden="true" />
            </div>
            
            <h1 className="text-xl font-semibold text-gray-900 mb-2">
              เกิดข้อผิดพลาดขึ้น
            </h1>
            
            <p className="text-gray-600 mb-6">
              ขออภัย เกิดข้อผิดพลาดที่ไม่คาดคิดขึ้น กรุณาลองใหม่อีกครั้ง หรือกลับไปหน้าหลัก
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mb-6 text-left">
                <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
                  รายละเอียดข้อผิดพลาด (Development)
                </summary>
                <div className="mt-2 p-3 bg-gray-100 rounded text-xs font-mono text-red-600 overflow-auto max-h-32">
                  <div className="font-bold mb-1">{this.state.error.name}:</div>
                  <div className="mb-2">{this.state.error.message}</div>
                  {this.state.error.stack && (
                    <div className="text-gray-500">
                      {this.state.error.stack}
                    </div>
                  )}
                </div>
              </details>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={this.handleRetry}
                className="btn btn-primary flex-1"
                aria-label="ลองใหม่อีกครั้ง"
              >
                <RefreshCw className="w-4 h-4 mr-2" aria-hidden="true" />
                ลองใหม่
              </button>
              
              <button
                onClick={this.handleGoHome}
                className="btn btn-outline flex-1"
                aria-label="กลับไปหน้าหลัก"
              >
                <Home className="w-4 h-4 mr-2" aria-hidden="true" />
                หน้าหลัก
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Hook version for functional components
export function useErrorHandler() {
  return (error: Error, errorInfo?: ErrorInfo) => {
    console.error('Error caught by useErrorHandler:', error, errorInfo);
    
    // In production, log to error reporting service
    if (process.env.NODE_ENV === 'production') {
      // Example: logErrorToService(error, errorInfo);
    }
  };
}

// Simple error fallback component
export function ErrorFallback({ 
  error, 
  resetError 
}: { 
  error: Error; 
  resetError: () => void; 
}) {
  return (
    <div className="alert alert-error" role="alert">
      <AlertTriangle className="w-5 h-5" aria-hidden="true" />
      <div>
        <h3 className="font-bold">เกิดข้อผิดพลาด</h3>
        <div className="text-xs">{error.message}</div>
      </div>
      <button 
        className="btn btn-sm btn-outline" 
        onClick={resetError}
        aria-label="ลองใหม่"
      >
        ลองใหม่
      </button>
    </div>
  );
}

// Network error component
export function NetworkError({ 
  onRetry, 
  message = 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้' 
}: { 
  onRetry?: () => void; 
  message?: string; 
}) {
  return (
    <div className="alert alert-warning" role="alert">
      <AlertTriangle className="w-5 h-5" aria-hidden="true" />
      <div>
        <h3 className="font-bold">ปัญหาการเชื่อมต่อ</h3>
        <div className="text-xs">{message}</div>
      </div>
      {onRetry && (
        <button 
          className="btn btn-sm btn-primary" 
          onClick={onRetry}
          aria-label="ลองเชื่อมต่อใหม่"
        >
          <RefreshCw className="w-4 h-4 mr-1" aria-hidden="true" />
          ลองใหม่
        </button>
      )}
    </div>
  );
}