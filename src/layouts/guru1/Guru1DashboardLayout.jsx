import React from "react";
import {
  Box,
  Flex,
  Avatar,
  Heading,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { useAuth } from "contexts/AuthContext";

const DashboardGuru = () => {
  const { currentUser } = useAuth();
  const bgCard = useColorModeValue("white", "gray.800");
  const textColor = useColorModeValue("gray.700", "white");

  return (
    <Box px={6} pt={4} pb={8}>
      <Box
        bg={bgCard}
        borderRadius="xl"
        boxShadow="md"
        p={6}
        mb={6}
      >
        <Flex align="center" mb={4} gap={6} flexWrap="wrap">
          <Avatar
            size="xl"
            name={currentUser.nama}
            src={currentUser.foto_url}
            showBorder
            borderColor="blue.400"
          />
          <Box>
            <Heading size="lg" color={textColor}>
              Selamat Datang, {currentUser.nama}!
            </Heading>
            <Text color="gray.500" fontSize="sm">
              {currentUser.email}
            </Text>
          </Box>
        </Flex>
        <Text fontSize="md" color={textColor}>
          Ini adalah halaman dashboard utama untuk guru. Silakan gunakan menu di sidebar untuk mengelola kelas, jadwal, dan nilai.
        </Text>
      </Box>
    </Box>
  );
};

export default DashboardGuru;
