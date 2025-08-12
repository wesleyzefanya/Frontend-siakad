import { Box, useDisclosure, Portal } from "@chakra-ui/react";
import Sidebar from "components/sidebar/Sidebar";
import Navbar from "components/navbar/NavbarAdmin";
import { SidebarResponsive } from "components/sidebar/Sidebar";
import routes from "routes";
import React, { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { SidebarContext } from "contexts/SidebarContext";
import { useAuth } from "contexts/AuthContext";

const guruRoutes = routes.filter((route) => route.layout === "/guru");

export default function GuruDashboardLayout() {
  const { onOpen } = useDisclosure();
  const [fixed] = useState(false);
  const [toggleSidebar, setToggleSidebar] = useState(false);

  const { user, isAuthLoading } = useAuth(); // ✅ Ambil data user dari AuthContext

  document.documentElement.dir = "ltr";

  // 🔄 Saat AuthContext masih loading, jangan render layout
  if (isAuthLoading) return null;

  // 🚫 Jika belum login atau role bukan guru, redirect ke login
  if (!user || user.role !== "guru") {
    return <Navigate to="/auth/sign-in" replace />;
  }

  const getActiveRoute = (routes) => {
    for (let route of routes) {
      if (window.location.href.includes(route.layout + route.path)) {
        return route.name;
      }
      if (route.collapse) {
        const active = getActiveRoute(route.items);
        if (active !== "Default Brand Text") return active;
      }
    }
    return "Default Brand Text";
  };

  const getRoutes = (routes) =>
    routes.map((route, key) => {
      if (route.layout === "/guru") {
        return <Route path={route.path} element={route.component} key={key} />;
      }
      if (route.collapse) return getRoutes(route.items);
      return null;
    });

  return (
    <Box>
      <SidebarContext.Provider value={{ toggleSidebar, setToggleSidebar }}>
        <Sidebar
          display={{ sm: "none", xl: "block" }}
          routes={guruRoutes}
          user={user}
        />
        <SidebarResponsive
          display={{ sm: "flex", xl: "none" }}
          routes={guruRoutes}
          user={user}
        />

        <Box
          float="right"
          minHeight="100vh"
          height="100%"
          overflow="auto"
          position="relative"
          maxHeight="100%"
          w={{ base: "100%", xl: "calc(100% - 290px)" }}
          maxWidth={{ base: "100%", xl: "calc(100% - 290px)" }}
          transition="all 0.33s cubic-bezier(0.685, 0.0473, 0.346, 1)"
          transitionDuration=".2s, .2s, .35s"
          transitionProperty="top, bottom, width"
          transitionTimingFunction="linear, linear, ease"
        >
          <Portal>
            <Box>
              <Navbar
                onOpen={onOpen}
                logoText="Guru Dashboard"
                brandText={getActiveRoute(guruRoutes)}
                fixed={fixed}
                user={user}
              />
            </Box>
          </Portal>

          <Box
            mx="auto"
            p={{ base: "20px", md: "30px" }}
            pe="20px"
            minH="100vh"
            pt="50px"
          >
            <Routes>
              {getRoutes(guruRoutes)}
              {/* Default redirect jika path guru/ kosong */}
              <Route path="/" element={<Navigate to="/guru/dashboard" replace />} />
            </Routes>
          </Box>
        </Box>
      </SidebarContext.Provider>
    </Box>
  );
}
