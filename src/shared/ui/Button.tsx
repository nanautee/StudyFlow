// Простой переиспользуемый компонент кнопки.
// Добавлен более яркий акцентный красный цвет для основного варианта.

import React from "react";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "accent";
};

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  children,
  className = "",
  style,
  ...rest
}) => {
  // Базовые стили кнопки
  const baseStyle: React.CSSProperties = {
    padding: "8px 16px",
    borderRadius: 999,
    fontSize: 14,
    cursor: "pointer",
    transition:
      "background-color 0.2s ease, border-color 0.2s ease, transform 0.15s ease, box-shadow 0.15s ease",
    opacity: rest.disabled ? 0.6 : 1,
    borderWidth: 1,
    borderStyle: "solid",
    boxShadow: "0 0 0 rgba(0,0,0,0)",
  };

  // Палитра цветов для разных вариантов кнопки
  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: "#ef4444", // яркий, но не неоновый красный
      color: "#f9fafb",
      borderColor: "#b91c1c",
      boxShadow: "0 8px 16px rgba(185, 28, 28, 0.25)",
    },
    secondary: {
      backgroundColor: "#f3f4f6", // светло-серый
      color: "#111827",
      borderColor: "#d1d5db",
    },
    accent: {
      backgroundColor: "#b91c1c",
      color: "#fef2f2",
      borderColor: "#7f1d1d",
      boxShadow: "0 8px 18px rgba(127, 29, 29, 0.3)",
    },
  };

  const mergedStyle: React.CSSProperties = {
    ...baseStyle,
    ...variantStyles[variant],
    ...style,
  };

  const handleMouseEnter: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    (e.currentTarget.style.transform = "translateY(-1px) scale(1.01)");
  };

  const handleMouseLeave: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    (e.currentTarget.style.transform = "translateY(0) scale(1)");
  };

  return (
    <button
      style={mergedStyle}
      className={className}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...rest}
    >
      {children}
    </button>
  );
};

