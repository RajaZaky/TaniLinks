import { type ButtonHTMLAttributes, type AnchorHTMLAttributes } from 'react';

interface ButtonBaseProps {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: string;
  children: React.ReactNode;
}

type ButtonAsButton = ButtonBaseProps & ButtonHTMLAttributes<HTMLButtonElement> & { as?: 'button' };
type ButtonAsLink = ButtonBaseProps & AnchorHTMLAttributes<HTMLAnchorElement> & { as: 'a' };

type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', icon, children, className = '' } = props;
  const sizeClass = size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : '';
  const variantClass = `btn-${variant}`;
  const combinedClass = `btn ${variantClass} ${sizeClass} ${className}`.trim();

  if (props.as === 'a') {
    const { as, ...anchorProps } = props as ButtonAsLink;
    return (
      <a className={combinedClass} {...anchorProps}>
        {icon && <i className={icon} />}
        {children}
      </a>
    );
  }

  const { as, ...buttonProps } = props as ButtonAsButton;
  return (
    <button className={combinedClass} {...buttonProps}>
      {icon && <i className={icon} />}
      {children}
    </button>
  );
}
