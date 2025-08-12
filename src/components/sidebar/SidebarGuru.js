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
import { IoLogOutOutline, IoMenuOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { useAuth } from "contexts/AuthContext";
import {
  renderThumb,
  renderTrack,
  renderView,
} from "components/scrollbar/Scrollbar";
import SidebarGuruContent from "./components/SidebarGuruContent";
import ToggleColorMode from "components/ToggleColorMode";

function SidebarGuru({ routes }) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const cancelRef = useRef();

  const openLogoutDialog = () => setIsLogoutOpen(true);
  const closeLogoutDialog = () => setIsLogoutOpen(false);
  const confirmLogout = () => {
    logout();
    navigate("/auth/sign-in");
  };

  const filteredRoutes =
    routes?.filter((r) => !r.roles || r.roles.includes(currentUser?.role)) || [];

  return (
    <Box
      display={{ base: "none", xl: "block" }}
      position="fixed"
      w="280px"
      h="100vh"
      bg="gray.900"
      boxShadow="lg"
      p={4}
    >
      <Flex direction="column" justify="space-between" h="100%">
        {/* Header + Content */}
        <Box>
          <Text fontSize="2xl" fontWeight="bold" mb={6} color="white">
            Dashboard <Box as="span" color="purple.400">Guru</Box>
          </Text>
          <Scrollbars
            autoHide
            style={{ height: "calc(100vh - 240px)" }}
            renderTrackVertical={renderTrack}
            renderThumbVertical={renderThumb}
            renderView={renderView}
          >
            <SidebarGuruContent routes={filteredRoutes} user={currentUser} />
          </Scrollbars>
        </Box>

        {/* Footer */}
        <Flex direction="column" align="center" mt={4}>
          <Avatar
            size="md"
            name={currentUser?.nama}
            src={currentUser?.foto_url || ""}
            mb={2}
            bg="purple.500"
            border="2px solid"
            borderColor="purple.500"
          />
          <Text
            fontSize="sm"
            fontWeight="medium"
            color="white"
            isTruncated
            maxW="90%"
          >
            {currentUser?.nama || "Guru"}
          </Text>
          <Button
            size="sm"
            mt={3}
            bg="red.500"
            color="white"
            leftIcon={<IoLogOutOutline />}
            _hover={{ bg: "red.600" }}
            onClick={openLogoutDialog}
          >
            Logout
          </Button>
          <Box mt={3}>
            <ToggleColorMode />
          </Box>
        </Flex>
      </Flex>

      {/* Logout Confirmation */}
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
    </Box>
  );
}

export function SidebarResponsiveGuru({ routes }) {
  const { currentUser, logout } = useAuth();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const btnRef = React.useRef();
  const navigate = useNavigate();

  const filteredRoutes =
    routes?.filter((r) => !r.roles || r.roles.includes(currentUser?.role)) || [];

  const handleLogout = () => {
    logout();
    navigate("/auth/sign-in");
  };

  return (
    <Flex display={{ base: "flex", xl: "none" }} alignItems="center">
      <Flex ref={btnRef} onClick={onOpen} cursor="pointer">
        <Icon as={IoMenuOutline} w={6} h={6} me="10px" />
      </Flex>

      <Drawer isOpen={isOpen} placement="left" onClose={onClose} finalFocusRef={btnRef}>
        <DrawerOverlay />
        <DrawerContent bg="gray.900" maxW="280px">
          <DrawerCloseButton color="white" />
          <DrawerBody p={4}>
            <Flex direction="column" justify="space-between" h="100%">
              <Box>
                <Text fontSize="2xl" fontWeight="bold" mb={6} color="white">
                  Dashboard <Box as="span" color="purple.400">Guru</Box>
                </Text>
                <Scrollbars
                  autoHide
                  style={{ height: "calc(100vh - 240px)" }}
                  renderTrackVertical={renderTrack}
                  renderThumbVertical={renderThumb}
                  renderView={renderView}
                >
                  <SidebarGuruContent routes={filteredRoutes} user={currentUser} />
                </Scrollbars>
              </Box>

              <Flex direction="column" align="center" mt={4}>
                <Avatar
                  size="md"
                  name={currentUser?.nama}
                  src={currentUser?.foto_url || ""}
                  mb={2}
                  bg="purple.500"
                />
                <Text fontSize="sm" fontWeight="medium" color="white">
                  {currentUser?.nama || "Guru"}
                </Text>
                <Button
                  size="sm"
                  mt={3}
                  bg="red.500"
                  color="white"
                  leftIcon={<IoLogOutOutline />}
                  _hover={{ bg: "red.600" }}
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

SidebarGuru.propTypes = {
  routes: PropTypes.arrayOf(PropTypes.object),
};

SidebarResponsiveGuru.propTypes = {
  routes: PropTypes.arrayOf(PropTypes.object),
};

export default SidebarGuru;
