import React, { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { SidebarContext } from "contexts/SidebarContext";
import SidebarResponsive from "components/sidebar/SidebarSiswa.js";
import routes from "routes.js";
import { Box, useDisclosure } from "@chakra-ui/react";
import { useAuth } from "contexts/AuthContext"; // ⬅️ Import AuthContext

const siswaRoutes = routes.filter((route) => route.layout === "/siswa");

export default function SiswaDashboardLayout(props) {
  const { ...rest } = props;
  const [fixed] = useState(false);
  const [toggleSidebar, setToggleSidebar] = useState(false);

  const { currentUser, isAuthLoading } = useAuth(); // ⬅️ Pakai context

  const { onOpen } = useDisclosure();
  document.documentElement.dir = "ltr";

  const getRoute = () =>
    window.location.pathname !== "/siswa/full-screen-maps";

  const getActiveRoute = (routes) => {
    for (let route of routes) {
      if (route.collapse || route.category) {
        const active = getActiveRoute(route.items);
        if (active !== "Default Brand Text") return active;
      } else if (
        window.location.href.includes(route.layout + route.path)
      ) {
        return route.name;
      }
    }
    return "Default Brand Text";
  };

  const getActiveNavbar = (routes) => {
    for (let route of routes) {
      if (route.collapse || route.category) {
        const active = getActiveNavbar(route.items);
        if (active) return active;
      } else if (
        window.location.href.includes(route.layout + route.path)
      ) {
        return route.secondary;
      }
    }
    return false;
  };

  const getActiveNavbarText = (routes) => {
    for (let route of routes) {
      if (route.collapse || route.category) {
        const active = getActiveNavbarText(route.items);
        if (active) return active;
      } else if (
        window.location.href.includes(route.layout + route.path)
      ) {
        return route.messageNavbar;
      }
    }
    return false;
  };

  const getRoutes = (routes) =>
    routes.map((route, key) => {
      if (route.layout === "/siswa") {
        return <Route path={route.path} element={route.component} key={key} />;
      }
      if (route.collapse) return getRoutes(route.items);
      return null;
    });

  // ⏳ Jika masih loading, jangan render apapun dulu
  if (isAuthLoading) return null;

  // ❌ Redirect ke login jika belum login atau bukan siswa
  if (!currentUser || currentUser.role !== "siswa") {
    return <Navigate to="/auth/sign-in" replace />;
  }

  return (
    <Box>
      <SidebarContext.Provider value={{ toggleSidebar, setToggleSidebar }}>
        <SidebarResponsive
          routes={siswaRoutes}
          display="none"
          user={currentUser}
          {...rest}
        />
        <Box
          float="right"
          minHeight="100vh"
          height="100%"
          overflow="auto"
          position="relative"
          maxHeight="100%"
          w={{ base: "100%", xl: "calc( 100% - 290px )" }}
          maxWidth={{ base: "100%", xl: "calc( 100% - 290px )" }}
          transition="all 0.33s cubic-bezier(0.685, 0.0473, 0.346, 1)"
          transitionDuration=".2s, .2s, .35s"
          transitionProperty="top, bottom, width"
          transitionTimingFunction="linear, linear, ease"
        >
 
          {getRoute() ? (
            <Box
              mx="auto"
              p={{ base: "20px", md: "30px" }}
              pe="20px"
              minH="100vh"
              pt="50px"
            >
              <Routes>
                {getRoutes(siswaRoutes)}
                <Route
                  path="/"
                  element={<Navigate to="/siswa/dashboard" replace />}
                />
              </Routes>
            </Box>
          ) : null}
        </Box>
      </SidebarContext.Provider>
    </Box>
  );
}
