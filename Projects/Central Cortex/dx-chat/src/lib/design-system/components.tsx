/**
 * DX-Chat Design System — AIM/ICQ Component Library
 * Nostalgic-yet-modern reusable UI primitives.
 */

import React from 'react';
import clsx from 'clsx';

/* ==============================
   BUTTON
   ============================== */

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => (
  <button
    className={clsx(
      'inline-flex items-center justify-center font-medium rounded-[--radius-md] transition-all',
      'focus:outline-none focus:ring-2 focus:ring-aim-border-focus focus:ring-offset-1 focus:ring-offset-aim-bg-primary',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      {
        'bg-aim-accent text-aim-text-inverse hover:bg-aim-accent-hover shadow-sm active:scale-[0.98]':
          variant === 'primary',
        'bg-aim-bg-surface text-aim-text-primary border border-aim-border hover:bg-aim-bg-elevated':
          variant === 'secondary',
        'bg-transparent text-aim-text-secondary hover:text-aim-text-primary hover:bg-aim-bg-surface':
          variant === 'ghost',
        'bg-aim-red text-white hover:bg-aim-red/80':
          variant === 'danger',
      },
      {
        'px-2.5 py-1 text-[length:--font-size-xs]': size === 'sm',
        'px-4 py-2 text-[length:--font-size-sm]': size === 'md',
        'px-6 py-3 text-[length:--font-size-base]': size === 'lg',
      },
      className
    )}
    {...props}
  >
    {children}
  </button>
);

/* ==============================
   INPUT
   ============================== */

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, ...props }, ref) => (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-[length:--font-size-xs] text-aim-text-secondary font-medium">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={clsx(
          'bg-aim-bg-input border rounded-[--radius-md] px-3 py-2',
          'text-[length:--font-size-sm] text-aim-text-primary placeholder:text-aim-text-muted',
          'focus:outline-none focus:ring-2 focus:ring-aim-border-focus focus:border-aim-border-focus',
          'transition-[border-color,box-shadow]',
          error ? 'border-aim-red' : 'border-aim-border',
          className
        )}
        {...props}
      />
      {error && (
        <span className="text-[length:--font-size-xs] text-aim-red">{error}</span>
      )}
    </div>
  )
);
Input.displayName = 'Input';

/* ==============================
   TEXTAREA
   ============================== */

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, className, ...props }, ref) => (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-[length:--font-size-xs] text-aim-text-secondary font-medium">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        className={clsx(
          'bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-2',
          'text-[length:--font-size-sm] text-aim-text-primary placeholder:text-aim-text-muted',
          'focus:outline-none focus:ring-2 focus:ring-aim-border-focus focus:border-aim-border-focus',
          'resize-none transition-[border-color,box-shadow]',
          className
        )}
        {...props}
      />
    </div>
  )
);
TextArea.displayName = 'TextArea';

/* ==============================
   AVATAR
   ============================== */

export interface AvatarProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'away' | 'offline';
  fallback?: React.ReactNode;
  className?: string;
}

const avatarSizes = {
  sm: 'w-6 h-6',
  md: 'w-8 h-8',
  lg: 'w-10 h-10',
  xl: 'w-14 h-14',
};

const statusDotSizes = {
  sm: 'w-2 h-2 border',
  md: 'w-2.5 h-2.5 border-[1.5px]',
  lg: 'w-3 h-3 border-2',
  xl: 'w-3.5 h-3.5 border-2',
};

const statusColors = {
  online: 'bg-aim-online',
  away: 'bg-aim-yellow',
  offline: 'bg-aim-offline',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = '',
  size = 'md',
  status,
  fallback,
  className,
}) => (
  <div className={clsx('relative inline-flex shrink-0', className)}>
    <div
      className={clsx(
        avatarSizes[size],
        'rounded-full bg-aim-bg-elevated flex items-center justify-center overflow-hidden',
        'ring-1 ring-aim-border'
      )}
    >
      {src ? (
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      ) : (
        fallback || (
          <span className="text-aim-text-muted text-[length:--font-size-xs] font-bold">
            {alt?.charAt(0)?.toUpperCase() || '?'}
          </span>
        )
      )}
    </div>
    {status && (
      <div
        className={clsx(
          'absolute bottom-0 right-0 rounded-full border-aim-bg-primary',
          statusDotSizes[size],
          statusColors[status]
        )}
      />
    )}
  </div>
);

/* ==============================
   BADGE
   ============================== */

export interface BadgeProps {
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'danger';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'default', children, className }) => (
  <span
    className={clsx(
      'inline-flex items-center px-2 py-0.5 rounded-full text-[length:--font-size-xs] font-medium',
      {
        'bg-aim-bg-elevated text-aim-text-secondary': variant === 'default',
        'bg-aim-accent-subtle text-aim-accent': variant === 'accent',
        'bg-aim-green-subtle text-aim-green': variant === 'success',
        'bg-aim-yellow/20 text-aim-yellow': variant === 'warning',
        'bg-aim-red-subtle text-aim-red': variant === 'danger',
      },
      className
    )}
  >
    {children}
  </span>
);

/* ==============================
   SCROLLBAR STYLES (applied via className)
   ============================== */

export const scrollbarClass =
  '[&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-aim-bg-primary [&::-webkit-scrollbar-thumb]:bg-aim-border [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb:hover]:bg-aim-text-muted';

/* ==============================
   TOOLTIP (lightweight)
   ============================== */

export interface TooltipProps {
  text: string;
  children: React.ReactNode;
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({ text, children, className }) => (
  <div className={clsx('relative group inline-flex', className)}>
    {children}
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-aim-bg-elevated text-aim-text-primary text-[length:--font-size-xs] rounded-[--radius-sm] shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
      {text}
    </div>
  </div>
);
