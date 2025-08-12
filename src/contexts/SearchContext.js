// src/contexts/SearchContext.js
import React, { createContext, useContext, useState } from "react";

// 1. Buat context
const SearchContext = createContext();

// 2. Buat provider
export const SearchProvider = ({ children }) => {
  const [searchKeyword, setSearchKeyword] = useState("");

  return (
    <SearchContext.Provider value={{ searchKeyword, setSearchKeyword }}>
      {children}
    </SearchContext.Provider>
  );
};

// 3. Custom hook untuk akses context
export const useSearch = () => useContext(SearchContext);
