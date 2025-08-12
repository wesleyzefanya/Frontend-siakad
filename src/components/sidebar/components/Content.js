// chakra imports
import { Box, Flex, Stack, Avatar, Text } from "@chakra-ui/react";
//   Custom components
import Brand from "components/sidebar/components/Brand";
import Links from "components/sidebar/components/Links";
import SidebarCard from "components/sidebar/components/SidebarCard";
import React from "react";

// FUNCTIONS

function SidebarContent(props) {
  const { routes, user, options } = props; // Added options prop

  // SIDEBAR
  const isStudentUser = user && user.nim; // Simple check for student user by presence of nim

  // Check if options is undefined and provide default empty array to avoid prop type warning
  const safeOptions = options || [];

  return (
    <Flex direction='column' height='100%' pt='25px' px="16px" borderRadius='30px'>
      <Brand />
      {isStudentUser ? (
        <Flex direction="column" align="center" mt="4" mb="6" px="4">
          <Avatar
            size="xl"
            name={user.name}
            src={user.photo} // Use actual path or URL
            mb="3"
          />
          <Text fontWeight="bold" fontSize="md" color="navy.700">
            {user.name}
          </Text>
          <Text fontSize="sm" color="gray.500">
            {user.nim}
          </Text>
        </Flex>
      ) : (
        <Stack direction='column' mb='auto' mt='8px'>
          <Box ps='20px' pe={{ md: "16px", "2xl": "1px" }}>
            <Links routes={routes} options={safeOptions} />
          </Box>
        </Stack>
      )}

      <Box
        mt='60px'
        mb='40px'
        borderRadius='30px'>
        <SidebarCard />
      </Box>
    </Flex>
  );
}

export default SidebarContent;
