import React from 'react';
import { Box, Flex, Text, useColorModeValue } from '@chakra-ui/react';

const AdminDashboardCard = ({ icon, title, value, info, bgColor, iconBg }) => {
  const cardBg = useColorModeValue('white', 'gray.700');
  const textColor = useColorModeValue('gray.700', 'white');
  const iconBackground = iconBg || 'gray.200';

  return (
    <Box
      bg={cardBg}
      p="4"
      borderRadius="md"
      boxShadow="md"
      display="flex"
      alignItems="center"
      justifyContent="space-between"
    >
      <Flex
        w="56px"
        h="56px"
        bg={iconBackground}
        borderRadius="md"
        alignItems="center"
        justifyContent="center"
        mr="4"
      >
        {icon}
      </Flex>
      <Box flex="1">
        <Text fontSize="sm" color="gray.400" mb="1">
          {title}
        </Text>
        <Text fontSize="2xl" fontWeight="bold" color={textColor}>
          {value}
        </Text>
        {info && (
          <Text fontSize="xs" color="green.500" mt="1">
            {info}
          </Text>
        )}
      </Box>
    </Box>
  );
};

export default AdminDashboardCard;
