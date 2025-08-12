// src/components/sidebar/SidebarGuruResponsive.js

import React from "react";
import PropTypes from "prop-types";
import {
  Box,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  useDisclosure,
} from "@chakra-ui/react";
import { useLocation } from "react-router-dom";
import SidebarGuruContent from './components/SidebarGuruContent';


const SidebarGuruResponsive = ({ routes, user, ...rest }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const location = useLocation();

  React.useEffect(() => {
    // Tutup drawer setiap kali route berubah
    onClose();
  }, [location.pathname]);

  return (
    <Box {...rest}>
      {/* Trigger untuk buka drawer bisa ditempatkan di parent pakai onOpen */}
      <Drawer isOpen={isOpen} onClose={onClose} placement="left">
        <DrawerOverlay />
        <DrawerContent w="250px" maxW="250px">
          <SidebarGuruContent routes={routes} user={user} onClose={onClose} />
        </DrawerContent>
      </Drawer>
    </Box>
  );
};

SidebarGuruResponsive.propTypes = {
  routes: PropTypes.arrayOf(PropTypes.object).isRequired,
  user: PropTypes.object,
};

export default SidebarGuruResponsive;
