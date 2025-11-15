import React from 'react';

const Header: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <header className="bg-gray-800/20 py-6">
      <div className="container mx-auto px-4 text-center">
        <h1 className="text-4xl lg:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500">
          Výpočet zkratových poměrů
        </h1>
        <p className="mt-2 text-lg text-gray-400">
          Nástroj pro analýzu zkratových proudů v radiálních sítích.
        </p>
        {children}
      </div>
    </header>
  );
};

export default Header;