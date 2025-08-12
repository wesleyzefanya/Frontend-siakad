import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Flex,
  Text,
  Avatar,
  Button,
  useColorModeValue,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from "@chakra-ui/react";
import { IoLogOutOutline } from "react-icons/io5";
import { Scrollbars } from "react-custom-scrollbars-2";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import ContentSiswa from "components/sidebar/components/ContentSiswa";
import ToggleColorMode from "components/ToggleColorMode";
import { useAuth } from "contexts/AuthContext";
import { renderThumb, renderTrack, renderView } from "components/scrollbar/Scrollbar";

const getFilteredRoutes = (routes, user) => {
  if (!user || !user.role) {
    return routes.filter((r) => !r.roles);
  }
  return routes.filter((r) => !r.roles || (r.roles && r.roles.includes(user.role)));
};

function SidebarSiswa({ routes }) {
  const { currentUser, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();

  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const cancelRef = useRef();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/auth/siswa/me", {
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
        });
        setProfile({ ...res.data, role: "siswa" });
      } catch (err) {
        console.error("Gagal mengambil data siswa:", err);
      }
    };

    if (currentUser?.token) {
      fetchProfile();
    }
  }, [currentUser]);

  const openLogoutDialog = () => setIsLogoutOpen(true);
  const closeLogoutDialog = () => setIsLogoutOpen(false);
  const confirmLogout = () => {
    logout();
    navigate("/auth/sign-in");
  };

  const sidebarBg = useColorModeValue("white", "navy.800");
  const shadow = useColorModeValue(
    "14px 17px 40px 4px rgba(112, 144, 176, 0.08)",
    "unset"
  );

  const filteredRoutes = getFilteredRoutes(routes, profile);

  return (
    <Box display={{ sm: "none", xl: "block" }} position="fixed" w="280px" h="100vh" bg={sidebarBg} boxShadow={shadow} p={4}>
      <Flex direction="column" justify="space-between" h="100%">
        {/* Sidebar content */}
        <Box>
          <Text fontSize="2xl" fontWeight="bold" mb={6}>
            Dashboard <Box as="span" color="blue.400">Siswa</Box>
          </Text>
          <Scrollbars
            autoHide
            style={{ height: "calc(100vh - 240px)" }}
            renderTrackVertical={renderTrack}
            renderThumbVertical={renderThumb}
            renderView={renderView}
          >
            {profile && (
              <ContentSiswa routes={filteredRoutes} user={profile} />
            )}
          </Scrollbars>
        </Box>

        {/* Footer: avatar + tombol logout */}
        <Flex direction="column" align="center" mt={4}>
          <Avatar
            size="md"
            name={profile?.nama}
            src={profile?.foto_url || ""}
            mb={2}
            bg="blue.500"
            border="2px solid"
            borderColor="blue.500"
          />
          <Text fontSize="sm" fontWeight="medium" isTruncated maxW="90%">
            {profile?.nama || "Siswa"}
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

      {/* Logout Confirmation Dialog */}
      <AlertDialog
        isOpen={isLogoutOpen}
        leastDestructiveRef={cancelRef}
        onClose={closeLogoutDialog}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Konfirmasi Logout
            </AlertDialogHeader>
            <AlertDialogBody>
              Yakin ingin keluar dari akun Anda?
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={closeLogoutDialog}>
                Batal
              </Button>
              <Button colorScheme="red" onClick={confirmLogout} ml={3}>
                Keluar
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
}

SidebarSiswa.propTypes = {
  routes: PropTypes.arrayOf(PropTypes.object),
};

export default SidebarSiswa;
