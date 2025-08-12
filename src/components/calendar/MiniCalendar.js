// MiniCalendar.jsx
import React, { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "assets/css/MiniCalendar.css";
import { Text, Icon, Box, useColorModeValue } from "@chakra-ui/react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import Card from "components/card/Card";

export default function MiniCalendar(props) {
  const { selectRange = false, ...rest } = props;
  const [value, onChange] = useState(new Date());

  const bgCard = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");

  return (
    <Card
      align="center"
      direction="column"
      w="100%"
      minH="320px"
      h="100%"
      p="20px"
      bg={bgCard}
      borderRadius="lg"
      border="1px solid"
      borderColor={borderColor}
      boxShadow="md"
      {...rest}
    >
      <Box w="100%" maxW="300px">
        <Calendar
          onChange={onChange}
          value={value}
          selectRange={selectRange}
          view="month"
          prevLabel={<Icon as={MdChevronLeft} w="5" h="5" />}
          nextLabel={<Icon as={MdChevronRight} w="5" h="5" />}
          tileContent={({ date, view }) =>
            view === "month" ? (
              <Text color="brand.500" fontSize="xs" textAlign="center" mt="1">
                {/* Custom content if needed */}
              </Text>
            ) : null
          }
        />
      </Box>
    </Card>
  );
}
