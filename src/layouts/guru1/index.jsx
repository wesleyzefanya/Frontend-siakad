// src/layouts/guru1/index.jsx

import React, { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Box, Portal, useDisclosure } from "@chakra-ui/react";

// Context dan komponen
import { SidebarContext } from "contexts/SidebarContext";
import { useAuth } from "contexts/AuthContext";

// Komponen khusus Guru
import SidebarGuru from "components/sidebar/SidebarGuru";
import SidebarGuruResponsive from "components/sidebar/SidebarGuruResponsive";


// Ambil route khusus guru
import routes from "routes";
const guru1Routes = routes.filter((route) => route.layout === "/guru1");

export default function Guru1DashboardLayout() {
  const { onOpen } = useDisclosure();
  const [fixed] = useState(false);
  const [toggleSidebar, setToggleSidebar] = useState(false);
  const { currentUser, isAuthLoading } = useAuth();

  document.documentElement.dir = "ltr";

  if (isAuthLoading) return null;

  if (!currentUser || currentUser.role !== "guru") {
    return <Navigate to="/auth/sign-in" replace />;
  }

  // Ambil nama route aktif dari URL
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

  // Generate <Route> untuk setiap route guru
  const getRoutes = (routes) =>
    routes.map((route, key) => {
      if (route.layout === "/guru1") {
        return <Route path={route.path} element={route.component} key={key} />;
      }
      if (route.collapse) return getRoutes(route.items);
      return null;
    });

  return (
    <Box>
      <SidebarContext.Provider value={{ toggleSidebar, setToggleSidebar }}>
        {/* Sidebar utama */}
        <SidebarGuru
          display={{ sm: "none", xl: "block" }}
          routes={guru1Routes}
          user={currentUser}
        />

        {/* Sidebar responsive untuk mobile */}
        <SidebarGuruResponsive
          display={{ sm: "flex", xl: "none" }}
          routes={guru1Routes}
          user={currentUser}
        />

        <Box
          float="right"
          minHeight="100vh"
          overflow="auto"
          position="relative"
          w={{ base: "100%", xl: "calc(100% - 290px)" }}
          maxW={{ base: "100%", xl: "calc(100% - 290px)" }}
          transition="all 0.33s cubic-bezier(0.685, 0.0473, 0.346, 1)"
          transitionDuration=".2s, .2s, .35s"
          transitionProperty="top, bottom, width"
          transitionTimingFunction="linear, linear, ease"
        >


          <Box mx="auto" p={{ base: "20px", md: "30px" }} pe="20px" minH="100vh" pt="50px">
            <Routes>
              {getRoutes(guru1Routes)}
              {/* Redirect default ke dashboard */}
              <Route path="/" element={<Navigate to="/guru1/dashboard" replace />} />
            </Routes>
          </Box>
        </Box>
      </SidebarContext.Provider>
    </Box>
  );
}
