// src/components/sidebar/SidebarGuruContent.jsx

import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Box,
  Flex,
  Icon,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import {
  MdHome,
  MdLibraryBooks,
  MdPeople,
  MdPerson,
  MdSchedule, // 🆕 pastikan ini diimport
} from "react-icons/md";

const SidebarGuruContent = () => {
  const location = useLocation();
  const activeColor = useColorModeValue("purple.600", "purple.300");
  const inactiveColor = useColorModeValue("gray.600", "gray.300");
  const activeBg = useColorModeValue("purple.100", "gray.700");
  const hoverBg = useColorModeValue("gray.100", "gray.600");

  const menuItems = [
  {
    name: "Dashboard",
    path: "/guru1/dashboard",
    icon: MdHome,
  },
  {
    name: "Lihat Nilai",
    path: "/guru1/manage-nilai",
    icon: MdLibraryBooks,
  },
  {
    name: "Input Nilai Batch", // ✅ Tambahan ini
    path: "/guru1/manage-nilai-batch",
    icon: MdLibraryBooks,
  },
  {
    name: "Daftar Siswa",
    path: "/guru1/manage-data-siswa",
    icon: MdPeople,
  },
  {
    name: "Kelola Presensi",
    path: "/guru1/manage-presensi",
    icon: MdSchedule,
  },
  {
    name: "Profil",
    path: "/guru1/view-data-pribadi",
    icon: MdPerson,
  },
];


  return (
    <Box>
      {menuItems.map((item) => {
        const isActive = location.pathname.startsWith(item.path);
        return (
          <NavLink key={item.path} to={item.path} style={{ textDecoration: "none" }}>
            <Flex
              align="center"
              px="4"
              py="2"
              borderRadius="md"
              bg={isActive ? activeBg : "transparent"}
              _hover={{ bg: hoverBg }}
              transition="all 0.2s"
              cursor="pointer"
            >
              <Icon
                as={item.icon}
                boxSize={5}
                color={isActive ? activeColor : inactiveColor}
                mr={3}
              />
              <Text fontWeight="medium" color={isActive ? activeColor : inactiveColor}>
                {item.name}
              </Text>
            </Flex>
          </NavLink>
        );
      })}
    </Box>
  );
};

export default SidebarGuruContent;
