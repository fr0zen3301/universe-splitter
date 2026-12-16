import React from "react";

const OptionInput = ({ value, onChange, placeholder, id }) => {
    return (
        <input
            id={id}
            type="text"
            value={value}
            onChange={onChange}
            onFocus={(e) => e.target.select()}
            placeholder={placeholder}
            className="
            w-full
            bg-transparent
            border-b border-white/70
            text-white
            focus:outline-none
            focus:border-[#D9CFFF]
            tracking-wide
            placeholder-white/40
            text-start
            selection:bg-[#CBBFFF]/30"
        />
    );
};

export default OptionInput;
