// src/components/sidebar/SidebarContent.js

import React from "react";
import {
  Box,
  Flex,
  Text,
  VStack,
  Link,
  Icon,
  useColorModeValue,
  Avatar,
} from "@chakra-ui/react";
import { NavLink } from "react-router-dom";

const SidebarContent = ({ routes, user, onClose }) => {
  const activeBg = useColorModeValue("blue.100", "blue.700");
  const hoverBg = useColorModeValue("gray.100", "gray.700");

  return (
    <Box p="4" w="full">
      {/* ✅ Avatar dan nama */}
      <Flex direction="column" align="center" mb="4">
        <Avatar
          size="xl"
          name={user?.nama}
          src={user?.foto_url}
          mb={2}
        />
        <Text fontSize="lg" fontWeight="bold">
          {user?.nama || "User"}
        </Text>
        <Text fontSize="sm" color="gray.500">
          {user?.email || ""}
        </Text>
      </Flex>

      {/* ✅ Navigasi */}
      <VStack align="start" spacing="2" w="full">
        {routes.map((route, index) => (
          <Link
            as={NavLink}
            to={route.layout + route.path}
            key={index}
            onClick={onClose}
            _activeLink={{
              bg: activeBg,
              fontWeight: "bold",
              color: "blue.600",
            }}
            px="3"
            py="2"
            borderRadius="md"
            w="full"
            _hover={{ textDecoration: "none", bg: hoverBg }}
          >
            <Flex align="center" gap="2">
              {route.icon && <Icon as={route.icon} boxSize="4" />}
              <Text fontSize="sm">{route.name}</Text>
            </Flex>
          </Link>
        ))}
      </VStack>
    </Box>
  );
};

export default SidebarContent;
