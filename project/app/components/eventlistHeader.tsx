"use client";
import React from 'react';

interface HeadingProps {
  text: string;
}

const Heading: React.FC<HeadingProps> = ({ text }) => {
  return (
    <h1 className="text-3xl font-semibold text-center text-gray-800 p-5">
      {text}
    </h1>
  );
};

export default Heading;