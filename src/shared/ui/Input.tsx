// Универсальный текстовый инпут
// Используется для ввода названий задач, сумм, описаний и т.п.

import React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
};

export const Input: React.FC<InputProps> = ({ label, ...rest }) => {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {label && (
        <span style={{ fontSize: 13, color: "#4b5563" }}>
          {label}
        </span>
      )}
      <input
        {...rest}
        style={{
          padding: "8px 10px",
          borderRadius: 8,
          border: "1px solid #d1d5db",
          fontSize: 14,
          outline: "none",
        }}
      />
    </label>
  );
};


