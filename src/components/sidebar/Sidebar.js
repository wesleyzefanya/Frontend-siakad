import React, { useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Flex,
  Button,
  Text,
  Avatar,
  Icon,
  Drawer,
  DrawerBody,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  useDisclosure,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from "@chakra-ui/react";
import { Scrollbars } from "react-custom-scrollbars-2";
import { IoLogOutOutline, IoMenuOutline, IoSchoolOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { useAuth } from "contexts/AuthContext";
import Content from "./components/Content";
import ToggleColorMode from "components/ToggleColorMode";
import {
  renderThumb,
  renderTrack,
  renderView,
} from "components/scrollbar/Scrollbar";

// Filter route berdasarkan role user
const getFilteredRoutes = (routes, user) => {
  if (!user || !user.role) return routes.filter((r) => !r.roles);
  return routes.filter((r) => !r.roles || r.roles.includes(user.role));
};

// ===================== Sidebar Desktop ======================
function Sidebar({ routes, user }) {
  const safeUser = user || {};
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const cancelRef = useRef();

  const openLogoutDialog = () => setIsLogoutOpen(true);
  const closeLogoutDialog = () => setIsLogoutOpen(false);
  const confirmLogout = () => {
    logout();
    navigate("/auth/sign-in");
  };

  const sidebarBg = "black";
  const textColor = "white";
  const filteredRoutes = getFilteredRoutes(routes, safeUser);

  return (
    <Box
      display={{ base: "none", xl: "block" }}
      position="fixed"
      w="280px"
      h="100vh"
      bg={sidebarBg}
      p={5}
    >
      <Flex direction="column" justify="space-between" h="100%">
        {/* Header */}
        <Box mb={6}>
          <Flex align="center" gap={2}>
            <Icon as={IoSchoolOutline} boxSize={6} color="purple.400" />
            <Text fontSize="2xl" fontWeight="bold" color={textColor}>
              SMPN 4 <Text as="span" color="purple.400">MANDAU</Text>
            </Text>
          </Flex>
        </Box>

        {/* Navigation Content */}
        <Scrollbars
          autoHide
          style={{ height: "calc(100vh - 280px)" }}
          renderTrackVertical={renderTrack}
          renderThumbVertical={renderThumb}
          renderView={renderView}
        >
          <Content routes={filteredRoutes} user={safeUser} />
        </Scrollbars>

        {/* Footer */}
        <Flex direction="column" align="center" mt={4}>
          <Avatar
            size="md"
            name={safeUser?.nama}
            src={safeUser?.foto_url}
            mb={2}
            bg="gray.700"
            border="2px solid"
            borderColor="purple.400"
          />
          <Text fontSize="sm" fontWeight="medium" color={textColor} isTruncated maxW="90%">
            {safeUser?.nama || "Pengguna"}
          </Text>
          <Button
            size="sm"
            mt={3}
            bg="red.500"
            color="white"
            _hover={{ bg: "red.600" }}
            leftIcon={<IoLogOutOutline />}
            onClick={openLogoutDialog}
          >
            Logout
          </Button>
          <Box mt={3}>
            <ToggleColorMode />
          </Box>
        </Flex>

        {/* Logout Dialog */}
        <AlertDialog
          isOpen={isLogoutOpen}
          leastDestructiveRef={cancelRef}
          onClose={closeLogoutDialog}
        >
          <AlertDialogOverlay>
            <AlertDialogContent bg="gray.800" color="white">
              <AlertDialogHeader fontSize="lg" fontWeight="bold">
                Konfirmasi Logout
              </AlertDialogHeader>
              <AlertDialogBody>
                Yakin ingin keluar dari akun Anda?
              </AlertDialogBody>
              <AlertDialogFooter>
                <Button
                  ref={cancelRef}
                  onClick={closeLogoutDialog}
                  bg="gray.600"
                  color="white"
                  _hover={{ bg: "gray.500" }}
                >
                  Batal
                </Button>
                <Button
                  onClick={confirmLogout}
                  ml={3}
                  bg="red.500"
                  color="white"
                  _hover={{ bg: "red.600" }}
                >
                  Keluar
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialogOverlay>
        </AlertDialog>
      </Flex>
    </Box>
  );
}

// ===================== Sidebar Mobile ======================
export function SidebarResponsive({ routes, user }) {
  const safeUser = user || {};
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const btnRef = React.useRef();

  const sidebarBg = "black";
  const textColor = "white";
  const filteredRoutes = getFilteredRoutes(routes, safeUser);

  const handleLogout = () => {
    logout();
    navigate("/auth/sign-in");
  };

  return (
    <Flex display={{ base: "flex", xl: "none" }} alignItems="center">
      <Flex ref={btnRef} onClick={onOpen} cursor="pointer">
        <Icon as={IoMenuOutline} w={6} h={6} color="white" />
      </Flex>

      <Drawer isOpen={isOpen} placement="left" onClose={onClose} finalFocusRef={btnRef}>
        <DrawerOverlay />
        <DrawerContent bg={sidebarBg} maxW="280px" color={textColor}>
          <DrawerCloseButton color="white" />
          <DrawerBody p={4}>
            <Flex direction="column" justify="space-between" h="100%">
              {/* Header */}
              <Box mb={6}>
                <Flex align="center" gap={2}>
                  <Icon as={IoSchoolOutline} boxSize={6} color="purple.400" />
                  <Text fontSize="2xl" fontWeight="bold" color="white">
                    SMPN 4 <Text as="span" color="purple.400">MANDAU</Text>
                  </Text>
                </Flex>
              </Box>

              {/* Navigation */}
              <Scrollbars
                autoHide
                style={{ height: "calc(100vh - 280px)" }}
                renderTrackVertical={renderTrack}
                renderThumbVertical={renderThumb}
                renderView={renderView}
              >
                <Content routes={filteredRoutes} user={safeUser} />
              </Scrollbars>

              {/* Footer */}
              <Flex direction="column" align="center" mt={4}>
                <Avatar
                  size="md"
                  name={safeUser?.nama}
                  src={safeUser?.foto_url}
                  mb={2}
                  bg="gray.700"
                  border="2px solid"
                  borderColor="purple.400"
                />
                <Text fontSize="sm" fontWeight="medium" color="white">
                  {safeUser?.nama || "Pengguna"}
                </Text>
                <Button
                  size="sm"
                  mt={3}
                  bg="red.500"
                  color="white"
                  _hover={{ bg: "red.600" }}
                  leftIcon={<IoLogOutOutline />}
                  onClick={handleLogout}
                >
                  Logout
                </Button>
                <Box mt={3}>
                  <ToggleColorMode />
                </Box>
              </Flex>
            </Flex>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Flex>
  );
}

Sidebar.propTypes = {
  routes: PropTypes.arrayOf(PropTypes.object),
  user: PropTypes.object,
};
SidebarResponsive.propTypes = {
  routes: PropTypes.arrayOf(PropTypes.object),
  user: PropTypes.object,
};

export default Sidebar;
