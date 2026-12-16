import React from "react";
import { MAX_WEIGHT } from "./calculation";

const WeightInput = ({ value, onChange, id, ariaLabel }) => {
    const handleChange = (e) => {
        // Strip everything that isn't a digit
        const cleaned = e.target.value.replace(/[^\d]/g, "").replace(/^0+(?=\d)/, "");
        if (cleaned === "") {
            onChange("");
            return;
        }
        const n = parseInt(cleaned, 10);
        onChange(String(n > MAX_WEIGHT ? MAX_WEIGHT : n));
    };

    const handleKeyDown = (e) => {
        if (["-", "+", "e", "E", ".", ","].includes(e.key)) e.preventDefault();
    };

    // Block pasting non-digit
    const handlePaste = (e) => {
        const text = (e.clipboardData || window.clipboardData).getData("text");
        if (/\D/.test(text)) e.preventDefault();
    };

    // When the field loses focus, clamp into [1, MAX_WEIGHT]
    const handleBlur = (e) => {
        const n = parseInt(e.target.value, 10);
        const clamped = !n || n < 1 ? 1 : Math.min(MAX_WEIGHT, n);
        onChange(String(clamped));
    };

    return (
        <input
            id={id}
            aria-label={ariaLabel}
            type="number"
            inputMode="numeric"
            value={value}
            min="1"
            max={MAX_WEIGHT}
            step="1"
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onBlur={handleBlur}
            onFocus={(e) => e.target.select()}
            className="
            w-[68px]
            text-center
            bg-transparent
            border-b
            border-white/70
            text-white
            text-2xl
            focus:outline-none
            focus:border-[#D9CFFF]
            selection:bg-[#CBBFFF]/30
            "
        />
    );
};

export default WeightInput;
