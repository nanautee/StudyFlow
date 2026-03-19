// Карточка для визуального объединения блоков интерфейса

import React from "react";

type CardProps = {
  title?: string;
  children: React.ReactNode;
};

export const Card: React.FC<CardProps> = ({ title, children }) => {
  return (
    <section
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 12,
        padding: 16,
        border: "1px solid #e5e7eb",
      }}
    >
      {title && (
        <h2
          style={{
            fontSize: 16,
            fontWeight: 600,
            marginBottom: 12,
            color: "#111827",
          }}
        >
          {title}
        </h2>
      )}
      {children}
    </section>
  );
};


