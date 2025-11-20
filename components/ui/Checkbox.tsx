import React from 'react';

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  error?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  label,
  error,
  className = '',
  id,
  ...props
}) => {
  const checkboxId = id || label.toLowerCase().replace(/\s+/g, '-');
  
  return (
    <div className="flex items-start">
      <div className="flex items-center h-6">
        <input
          type="checkbox"
          id={checkboxId}
          className={`
            w-5 h-5 border-gray-dark
            text-primary-orange
            focus:ring-2 focus:ring-primary-orange focus:ring-offset-0
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? 'border-danger' : ''}
            ${className}
          `}
          {...props}
        />
      </div>
      <div className="ml-2">
        <label
          htmlFor={checkboxId}
          className="text-sm font-medium text-dark-primary cursor-pointer"
        >
          {label}
        </label>
        {error && (
          <p className="text-xs text-danger mt-0.5" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
};
