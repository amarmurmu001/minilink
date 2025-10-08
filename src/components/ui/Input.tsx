interface InputProps {
  label?: string;
  name: string;
  type?: string;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  pattern?: string;
  className?: string;
  disabled?: boolean;
}

export default function Input({
  label,
  name,
  type = 'text',
  placeholder,
  value,
  defaultValue,
  onChange,
  error,
  required = false,
  pattern,
  className = '',
  disabled = false,
}: InputProps) {
  return (
    <div className="form-control w-full">
      {label && (
        <label htmlFor={name} className="label">
          <span className="label-text">{label}</span>
        </label>
      )}
      <input
        type={type}
        id={name}
        name={name}
        placeholder={placeholder}
        defaultValue={defaultValue}
        value={value}
        onChange={onChange}
        required={required}
        pattern={pattern}
        disabled={disabled}
        className={`input input-bordered w-full ${error ? 'input-error' : ''} ${className}`}
      />
      {error && (
        <label className="label">
          <span className="label-text-alt text-error">{error}</span>
        </label>
      )}
    </div>
  );
}