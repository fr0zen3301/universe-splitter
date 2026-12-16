import React from 'react';
import FuzzyText from './FuzzyText';

const InfoButton = ({ onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="More Info"
      className="group inline-block border-b-2 border-[#D9CFFF]/80 hover:border-[#D9CFFF] pb-0 px-0"
    >
      <FuzzyText
        aria-hidden="true"
        fontSize="1.8rem"
        baseIntensity={0.1}
        hoverIntensity={0.3}
        enableHover={true}
      >
        More Info
      </FuzzyText>
    </button>
  );
};

export default InfoButton;
