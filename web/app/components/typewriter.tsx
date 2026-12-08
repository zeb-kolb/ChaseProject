"use client";

import { useEffect, useState, type InputHTMLAttributes } from "react";

type TypewriterProps = Omit<InputHTMLAttributes<HTMLInputElement>, "placeholder"> & {
  text: string;
  speed?: number;
};

export default function Typewriter({
  text,
  speed = 50,
  ...inputProps
}: TypewriterProps) {
  const [progress, setProgress] = useState({ text: "", value: "" });
  const displayText = progress.text === text ? progress.value : "";

  useEffect(() => {
    if (!text) {
      return;
    }

    let index = 0;
    const typingInterval = window.setInterval(() => {
      index += 1;
      setProgress({ text, value: text.slice(0, index) });

      if (index >= text.length) {
        window.clearInterval(typingInterval);
      }
    }, speed);

    return () => window.clearInterval(typingInterval);
  }, [text, speed]);

  return <input {...inputProps} placeholder={displayText} />;
}
