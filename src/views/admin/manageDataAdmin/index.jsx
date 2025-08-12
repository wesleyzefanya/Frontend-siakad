import React, { useEffect, useState } from "react";
import {
  Box,
  Heading,
  Text,
  SimpleGrid,
  useColorModeValue,
  Avatar,
  Flex,
  VStack,
  StackDivider,
  Icon,
  Input,
  Button,
  useToast,
  InputGroup,
  InputRightElement,
} from "@chakra-ui/react";
import { MdErrorOutline, MdVisibility, MdVisibilityOff } from "react-icons/md";
import axios from "axios";
import { useAuth } from "contexts/AuthContext";

const InfoField = ({ label, value, editable, onChange, name, type = "text" }) => {
  const textColor = useColorModeValue("gray.600", "gray.400");
  const valueColor = useColorModeValue("gray.800", "white");

  return (
    <Box>
      <Text fontSize="sm" color={textColor}>
        {label}
      </Text>
      {editable ? (
        <Input
          name={name}
          value={value || ""}
          onChange={onChange}
          placeholder={`Masukkan ${label}`}
          type={type}
        />
      ) : value ? (
        <Text fontWeight="medium" color={valueColor}>
          {value}
        </Text>
      ) : (
        <Flex align="center">
          <Icon as={MdErrorOutline} color="red.500" mr={2} />
          <Text fontSize="sm" fontStyle="italic" color="red.500">
            Perlu Dilengkapi
          </Text>
        </Flex>
      )}
    </Box>
  );
};

export default function ManageDataAdmin() {
  const { currentUser } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    password_lama: "",
    password_baru: "",
    konfirmasi_password_baru: "",
  });

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/auth/admin/me", {
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
        });
        const fetchedData = {
          ...res.data,
          name: res.data.nama,
        };
        setData(fetchedData);
        setFormData(fetchedData);
      } catch (error) {
        console.error("Gagal mengambil data admin:", error);
      }
    };

    if (currentUser?.token) fetchAdmin();
  }, [currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitEdit = async () => {
    try {
      const res = await axios.put("http://localhost:8000/api/auth/admin/update", formData, {
        headers: {
          Authorization: `Bearer ${currentUser.token}`,
        },
      });

      const updatedData = {
        ...res.data.data,
        name: res.data.data.nama,
      };

      setData(updatedData);
      setEditMode(false);
      toast({
        title: "Data admin berhasil diperbarui.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (err) {
      console.error("Gagal update data:", err);
      toast({
        title: "Gagal memperbarui data.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleSubmitPassword = async () => {
    if (passwordData.password_baru !== passwordData.konfirmasi_password_baru) {
      toast({
        title: "Konfirmasi password tidak cocok.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      await axios.put("http://localhost:8000/api/auth/admin/update-password", {
        current_password: passwordData.password_lama,
        new_password: passwordData.password_baru,
        new_password_confirmation: passwordData.konfirmasi_password_baru,
      }, {
        headers: {
          Authorization: `Bearer ${currentUser.token}`,
        },
      });

      toast({
        title: "Password berhasil diubah.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      setPasswordData({
        password_lama: "",
        password_baru: "",
        konfirmasi_password_baru: "",
      });
    } catch (err) {
      console.error("Gagal update password:", err);
      toast({
        title: err?.response?.data?.message || "Gagal memperbarui password.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleUploadFoto = async () => {
    if (!selectedFile) return;

    const formDataUpload = new FormData();
    formDataUpload.append("foto", selectedFile);

    try {
      const res = await axios.post(
        "http://localhost:8000/api/auth/admin/upload-foto",
        formDataUpload,
        {
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setData((prev) => ({
        ...prev,
        foto_url: res.data.data.foto_url,
        foto: res.data.data.foto,
      }));

      toast({
        title: "Foto berhasil diunggah.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      setSelectedFile(null);
    } catch (err) {
      console.error("Upload foto error:", err);
      toast({
        title: "Gagal upload foto.",
        description: err?.response?.data?.message,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  if (!data) return <Box p={8}>Loading...</Box>;

  return (
    <Box pt="120px" px={8} pb={8}>
      <Flex justify="space-between" align="center" mb={6}>
        <Heading size="lg">Profil Admin</Heading>
        <Button
          onClick={() => (editMode ? handleSubmitEdit() : setEditMode(true))}
          colorScheme={editMode ? "green" : "blue"}
        >
          {editMode ? "Simpan" : "Edit"}
        </Button>
      </Flex>

      <Flex align="center" mb={8}>
        <Avatar name={data.name} size="xl" mr={6} src={data.foto_url} />
        <Box>
          <Heading size="md">{data.name}</Heading>
          <Text color="gray.500">{data.email}</Text>

          {editMode && (
            <Box mt={2}>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setSelectedFile(e.target.files[0])}
              />
              <Button
                size="sm"
                mt={2}
                colorScheme="blue"
                onClick={handleUploadFoto}
                isDisabled={!selectedFile}
              >
                Upload Foto
              </Button>
            </Box>
          )}
        </Box>
      </Flex>

      <Box bg="white" p={6} borderRadius="xl" boxShadow="md">
        <VStack divider={<StackDivider />} spacing={6} align="stretch">
          <Box>
            <Heading size="md" mb={4}>
              Informasi Pribadi
            </Heading>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <InfoField
                label="Nama Lengkap"
                name="name"
                value={formData.name}
                onChange={handleChange}
                editable={editMode}
              />
              <InfoField label="Email" value={formData.email} editable={false} />
            </SimpleGrid>
          </Box>

          {editMode && (
            <Box>
              <Heading size="md" mb={4}>
                Ubah Password
              </Heading>
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <Input
                  placeholder="Password Lama"
                  name="password_lama"
                  value={passwordData.password_lama}
                  onChange={handlePasswordChange}
                  type="password"
                />
                <InputGroup>
                  <Input
                    placeholder="Password Baru"
                    name="password_baru"
                    value={passwordData.password_baru}
                    onChange={handlePasswordChange}
                    type={showPassword ? "text" : "password"}
                  />
                  <InputRightElement h={"full"}>
                    <Button
                      variant={"ghost"}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <Icon as={showPassword ? MdVisibilityOff : MdVisibility} />
                    </Button>
                  </InputRightElement>
                </InputGroup>
                <Input
                  placeholder="Konfirmasi Password Baru"
                  name="konfirmasi_password_baru"
                  value={passwordData.konfirmasi_password_baru}
                  onChange={handlePasswordChange}
                  type="password"
                />
              </SimpleGrid>
              <Button mt={4} colorScheme="purple" onClick={handleSubmitPassword}>
                Simpan Password
              </Button>
            </Box>
          )}
        </VStack>
      </Box>
    </Box>
  );
}
