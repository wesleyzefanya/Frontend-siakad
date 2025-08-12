import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { BrowserRouter } from "react-router-dom";
import { ChakraProvider, ColorModeScript } from "@chakra-ui/react";
import { SearchProvider } from "contexts/SearchContext";
import { AuthProvider } from "contexts/AuthContext";
import theme from "./theme/theme"; // pastikan file theme kamu punya config color mode

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* ⬇️ Tambahkan dukungan Chakra dan mode gelap */}
    <ChakraProvider theme={theme}>
      <ColorModeScript initialColorMode={theme.config.initialColorMode} />

      <BrowserRouter>
        <AuthProvider>
          <SearchProvider>
            <App />
          </SearchProvider>
        </AuthProvider>
      </BrowserRouter>
    </ChakraProvider>
  </React.StrictMode>
);
