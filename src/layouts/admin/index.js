import { Box } from "@chakra-ui/react";
import { SidebarResponsive } from "components/sidebar/Sidebar.js";
import Sidebar from "components/sidebar/Sidebar.js";
import routes from "routes.js";
import React, { useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { SidebarContext } from "contexts/SidebarContext";
import { useColorModeValue } from "@chakra-ui/react";
import { useAuth } from "contexts/AuthContext";


const adminRoutes = routes.filter((route) => route.layout === "/admin");

export default function AdminDashboardLayout(props) {
  const { user, ...rest } = props;
  const [toggleSidebar, setToggleSidebar] = useState(false);
  const { currentUser, isAuthLoading } = useAuth();
  const location = useLocation();
  const bgColor = useColorModeValue("white", "gray.800");

  const getRoute = () => location.pathname !== "/admin/full-screen-maps";

  const getRoutes = (routes) =>
    routes.map((route, key) => {
      if (route.layout === "/admin") {
        return <Route path={`${route.path}`} element={route.component} key={key} />;
      }
      if (route.collapse) {
        return getRoutes(route.items);
      }
      return null;
    });

  // 🔐 Loading saat auth
  if (isAuthLoading) return null;

  // 🚫 Redirect kalau bukan admin
  if (!currentUser || currentUser.role !== "admin") {
    return <Navigate to="/auth/sign-in" replace />;
  }

  return (
    <Box>
      <SidebarContext.Provider value={{ toggleSidebar, setToggleSidebar }}>
        <Sidebar display={{ sm: "none", xl: "block" }} routes={adminRoutes} user={currentUser} {...rest} />
        <SidebarResponsive routes={adminRoutes} user={currentUser} {...rest} />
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
          {getRoute() && (
            <Box mx="auto" p={{ base: "20px", md: "30px" }} pe="20px" minH="100vh" pt="50px">
              <Box
                bg={bgColor}
                borderRadius="lg"
                boxShadow="md"
                p={{ base: 4, md: 6 }}
                minH="100vh"
              >
                <Routes>
                  {getRoutes(adminRoutes)}
                  <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
                </Routes>
              </Box>
            </Box>
          )}
        </Box>
      </SidebarContext.Provider>
    </Box>
  );
}
