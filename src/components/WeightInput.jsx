import React from "react";

const WeightInput = ({ value, onChange }) => {
    const handleChange = (e) => {
        // Strip everything that isn't a digit
        const cleaned = e.target.value.replace(/[^\d]/g, "").replace(/^0+(?=\d)/, "");
        onChange(cleaned);
    };

    const handleKeyDown = (e) => {
        if (["-", "+", "e", "E", ".", ","].includes(e.key)) e.preventDefault();
    };

    // Block pasting non-digit
    const handlePaste = (e) => {
        const text = (e.clipboardData || window.clipboardData).getData("text");
        if (/\D/.test(text)) e.preventDefault();
    };

    // When the field loses focus, snap empty / zero back up to the minimum of 1
    const handleBlur = (e) => {
        const n = parseInt(e.target.value, 10);
        onChange(String(!n || n < 1 ? 1 : n));
    };

    return (
        <input
        type="number"
        inputMode="numeric"
        value={value}
        min="1"
        step="1"
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onBlur={handleBlur}
        onFocus={(e) => e.target.select()}
        className="
        w-[60px]
        text-center
        bg-transparent
        border-b
        border-white/70
        text-white
        text-2xl
        focus:outline-none
        focus:border-white
        selection:bg-white/20
        "
        />
    );
};

export default WeightInput;
