import React from "react";
import { Box, Flex, Stack, Avatar, Text } from "@chakra-ui/react";
import Brand from "components/sidebar/components/Brand";
import Links from "components/sidebar/components/Links";
import SidebarCard from "components/sidebar/components/SidebarCard";

function SidebarContentSiswa(props) {
  const { routes, user, options } = props;
  const safeOptions = options || [];

  const fotoUrl = user?.foto
    ? `http://localhost:8000/storage/foto_siswa/${user.foto}`
    : "";

  return (
    <Flex direction='column' height='100%' pt='25px' px='16px' borderRadius='30px'>
      <Brand />

      {/* Avatar dan Identitas Siswa */}
      <Flex direction="column" align="center" mt="4" mb="6" px="4">
        <Avatar
          size="xl"
          name={user?.nama || "Nama Siswa"}
          src={fotoUrl}
          mb="3"
        />
        <Text fontWeight="bold" fontSize="md" color="navy.700">
          {user?.nama || "Nama Siswa"}
        </Text>
        <Text fontSize="sm" color="gray.500">
          {user?.email || "siswa@example.com"}
        </Text>
      </Flex>

      {/* Navigasi Menu */}
      <Stack direction='column' mb='auto' mt='8px'>
        <Box ps='20px' pe={{ md: "16px", "2xl": "1px" }}>
          <Links routes={routes} options={safeOptions} />
        </Box>
      </Stack>

      {/* Card Bawah */}
      <Box mt='60px' mb='40px' borderRadius='30px'>
        <SidebarCard />
      </Box>
    </Flex>
  );
}

export default SidebarContentSiswa;
