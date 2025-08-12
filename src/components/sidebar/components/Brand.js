import React from "react";
import { Flex } from "@chakra-ui/react";
import { HSeparator } from "components/separator/Separator";

export function SidebarBrand() {
  return (
    <Flex align="center" justify="center" py={4}>
      <HSeparator mb="10px" />
    </Flex>
  );
}

export default SidebarBrand;
