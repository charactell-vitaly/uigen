import React, { useState, useEffect, useRef } from 'react';

export default function EditField({
  label,
  description,
  hint,
  type = 'text',
  options = [],
  value,
  onChange,
}) {
  const [keystrokeCount, setKeystrokeCount] = useState(0);
  const [focusTime, setFocusTime] = useState(0);
  const [focusBlurCount, setFocusBlurCount] = useState(0);
  const [isModified, setIsModified] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const focusStartTimeRef = useRef(null);
  const initialValueRef = useRef(value);

  // Timer for focus duration
  useEffect(() => {
    let interval;
    if (isFocused) {
      interval = setInterval(() => {
        setFocusTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isFocused]);

  const handleFocus = () => {
    setIsFocused(true);
    setFocusBlurCount((prev) => prev + 1);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const handleChange = (newValue) => {
    onChange(newValue);
    
    // Track keystrokes for text input
    if (type === 'text') {
      setKeystrokeCount((prev) => prev + 1);
    }

    // Track modification
    if (newValue !== initialValueRef.current) {
      setIsModified(true);
    } else {
      setIsModified(false);
    }
  };

  const handleCheckboxChange = (e) => {
    const newValue = e.target.checked;
    onChange(newValue);
    setIsModified(newValue !== initialValueRef.current);
  };

  const handleSelectChange = (e) => {
    const newValue = e.target.value;
    onChange(newValue);
    setIsModified(newValue !== initialValueRef.current);
  };

  const handleTextChange = (e) => {
    handleChange(e.target.value);
  };

  const formatTime = (seconds) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  return (
    <div className="space-y-3">
      {/* Label and Description */}
      <div>
        <label className="block text-sm font-semibold text-neutral-900 mb-1">
          {label}
        </label>
        <p className="text-xs text-neutral-600">{description}</p>
      </div>

      {/* Input Controls */}
      <div>
        {type === 'text' && (
          <input
            type="text"
            value={value}
            onChange={handleTextChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder="Enter value..."
            className="w-full px-4 py-2.5 text-sm border border-neutral-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
          />
        )}

        {type === 'select' && (
          <select
            value={value}
            onChange={handleSelectChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className="w-full px-4 py-2.5 text-sm border border-neutral-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all bg-white"
          >
            <option value="">Select an option...</option>
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}

        {type === 'checkbox' && (
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={value}
              onChange={handleCheckboxChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              className="w-5 h-5 rounded border border-neutral-200 text-blue-600 focus:ring-2 focus:ring-blue-500/20 cursor-pointer transition-all"
            />
            <span className="text-sm text-neutral-700 font-medium">
              I agree to the terms and conditions
            </span>
          </label>
        )}
      </div>

      {/* Hint Footer */}
      <p className="text-xs text-neutral-500 italic">{hint}</p>

      {/* Activity Stats Bar */}
      <div className="flex flex-wrap gap-4 pt-2 px-3 py-2.5 bg-neutral-50 rounded-lg border border-neutral-200">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-neutral-600">Keystrokes:</span>
          <span className="text-sm font-mono text-neutral-900">{keystrokeCount}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-neutral-600">Focus Time:</span>
          <span className="text-sm font-mono text-neutral-900">{formatTime(focusTime)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-neutral-600">Focus/Blur:</span>
          <span className="text-sm font-mono text-neutral-900">{focusBlurCount}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-neutral-600">Modified:</span>
          <span
            className={`text-sm font-mono font-semibold ${
              isModified ? 'text-blue-600' : 'text-neutral-400'
            }`}
          >
            {isModified ? 'Yes' : 'No'}
          </span>
        </div>
      </div>
    </div>
  );
}
