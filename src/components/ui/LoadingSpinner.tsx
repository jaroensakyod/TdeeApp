import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  text?: string;
  className?: string;
  fullScreen?: boolean;
}

export default function LoadingSpinner({ 
  size = 'md', 
  text, 
  className = '', 
  fullScreen = false 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'loading-sm',
    md: 'loading-md',
    lg: 'loading-lg',
    xl: 'loading-xl'
  };

  const containerClasses = fullScreen 
    ? 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'
    : 'flex items-center justify-center p-4';

  return (
    <div className={`${containerClasses} ${className}`} role="status" aria-live="polite">
      <div className="flex flex-col items-center space-y-3">
        <div 
          className={`loading loading-spinner ${sizeClasses[size]} text-primary`}
          aria-hidden="true"
        ></div>
        {text && (
          <p className="text-sm text-gray-600 animate-pulse">
            {text}
          </p>
        )}
        <span className="sr-only">
          {text || 'กำลังโหลด...'}
        </span>
      </div>
    </div>
  );
}

// Skeleton loading component for better perceived performance
export function SkeletonLoader({ 
  lines = 3, 
  className = '' 
}: { 
  lines?: number; 
  className?: string; 
}) {
  return (
    <div className={`animate-pulse ${className}`} role="status" aria-label="กำลังโหลดเนื้อหา">
      {Array.from({ length: lines }).map((_, index) => (
        <div 
          key={index}
          className={`h-4 bg-gray-200 rounded mb-2 ${
            index === lines - 1 ? 'w-3/4' : 'w-full'
          }`}
        ></div>
      ))}
      <span className="sr-only">กำลังโหลดเนื้อหา...</span>
    </div>
  );
}

// Card skeleton for food/exercise items
export function CardSkeleton({ count = 1 }: { count?: number }) {
  return (
    <div className="space-y-4" role="status" aria-label="กำลังโหลดรายการ">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="card bg-base-200 animate-pulse">
          <div className="card-body">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gray-300 rounded-lg"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                <div className="h-3 bg-gray-300 rounded w-1/4"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
      <span className="sr-only">กำลังโหลดรายการ...</span>
    </div>
  );
}

// Progress bar for file uploads/downloads
export function ProgressBar({ 
  progress, 
  text, 
  className = '' 
}: { 
  progress: number; 
  text?: string; 
  className?: string; 
}) {
  return (
    <div className={`w-full ${className}`} role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
      {text && (
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>{text}</span>
          <span>{Math.round(progress)}%</span>
        </div>
      )}
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className="bg-primary h-2 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        ></div>
      </div>
      <span className="sr-only">
        {text ? `${text} ${Math.round(progress)}% เสร็จสิ้น` : `${Math.round(progress)}% เสร็จสิ้น`}
      </span>
    </div>
  );
}