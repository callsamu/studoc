import type { ButtonHTMLAttributes } from 'react';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({ className, type = 'button', ...props }: ButtonProps) {
  const classes = className ? `repo-button ${className}` : 'repo-button';
  return <button type={type} className={classes} {...props} />;
}
