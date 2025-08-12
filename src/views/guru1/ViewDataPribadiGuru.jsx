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
  Textarea,
  Button,
  useToast,
  Spinner,
} from "@chakra-ui/react";
import { MdErrorOutline } from "react-icons/md";
import axios from "axios";
import { useAuth } from "contexts/AuthContext";

const InfoField = ({ label, value, editable, onChange, name, type = "text", color }) => {
  const textColor = color.text;
  const valueColor = color.value;

  return (
    <Box>
      <Text fontSize="sm" color={textColor} mb={1}>
        {label}
      </Text>
      {editable ? (
        type === "textarea" ? (
          <Textarea
            name={name}
            value={value || ""}
            onChange={onChange}
            placeholder={`Masukkan ${label}`}
            resize="vertical"
          />
        ) : (
          <Input
            name={name}
            value={value || ""}
            onChange={onChange}
            placeholder={`Masukkan ${label}`}
            type={type}
          />
        )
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

export default function ViewDataPribadiGuru() {
  const { currentUser } = useAuth();
  const toast = useToast();

  const borderColor = useColorModeValue("gray.300", "gray.700");
  const textColorHeading = useColorModeValue("gray.700", "gray.100");
  const textColor = useColorModeValue("gray.600", "gray.400");
  const valueColor = useColorModeValue("gray.800", "white");

  const [data, setData] = useState(null);
  const [formData, setFormData] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  // Fetch data from backend
  useEffect(() => {
    const fetchGuru = async () => {
      setLoading(true);
      try {
        const res = await axios.get("http://localhost:8000/api/auth/guru/me", {
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
        });

        const guruData = res.data?.data || res.data;
        setData(guruData); // simpan ke data, biar useEffect berikutnya isi form
      } catch (error) {
        console.error("Gagal mengambil data guru:", error);
        toast({
          title: "Gagal mengambil data profil.",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      } finally {
        setLoading(false);
      }
    };

    if (currentUser?.token) {
      fetchGuru();
    }
  }, [currentUser, toast]);

  // Sinkronkan formData saat data baru masuk
  useEffect(() => {
    if (data) {
      setFormData({
        nama: data.nama || "",
        email: data.email || "",
        nip: data.nip || "",
        no_hp: data.no_hp || "",
        alamat: data.alamat || "",
      });
    }
  }, [data]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const validateForm = () => {
    if (!formData.nama?.trim()) {
      toast({ title: "Nama wajib diisi.", status: "warning", duration: 2000, isClosable: true });
      return false;
    }
    if (!formData.nip?.trim()) {
      toast({ title: "NIP wajib diisi.", status: "warning", duration: 2000, isClosable: true });
      return false;
    }
    if (!formData.email?.trim()) {
      toast({ title: "Email wajib diisi.", status: "warning", duration: 2000, isClosable: true });
      return false;
    }
    return true;
  };

  const handleSubmitEdit = async () => {
    if (!validateForm()) return;

    const changed =
      Object.keys(formData).some((key) => formData[key] !== data[key]) || selectedFile !== null;

    if (!changed) {
      toast({
        title: "Tidak ada perubahan data.",
        status: "info",
        duration: 2000,
        isClosable: true,
      });
      setEditMode(false);
      return;
    }

    setSubmitting(true);
    try {
      const formPayload = new FormData();
      for (const key in formData) {
        if (key !== "foto") {
          formPayload.append(key, formData[key] || "");
        }
      }
      if (selectedFile) {
        formPayload.append("foto", selectedFile);
      }

      const res = await axios.post("http://localhost:8000/api/auth/guru/update", formPayload, {
        headers: {
          Authorization: `Bearer ${currentUser.token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      const updatedData = res.data?.data || res.data;

      setData(updatedData);
      setSelectedFile(null);
      setEditMode(false);

      toast({
        title: "Data guru berhasil diperbarui.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (err) {
      console.error("Gagal update data:", err);
      toast({
        title: err.response?.data?.message || "Gagal memperbarui data.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !data)
    return (
      <Box p={8} textAlign="center">
        <Spinner size="xl" />
        <Text mt={3} color={textColorHeading}>
          Memuat data...
        </Text>
      </Box>
    );

  return (
    <Box pt="120px" px={8} pb={8}>
      <Flex justify="space-between" align="center" mb={6} flexWrap="wrap">
        <Heading size="lg" mb={{ base: 4, md: 0 }} color={textColorHeading}>
          Profil Guru
        </Heading>
        <Button
          onClick={() => (editMode ? handleSubmitEdit() : setEditMode(true))}
          colorScheme={editMode ? "green" : "blue"}
          isLoading={submitting}
          loadingText="Menyimpan"
        >
          {editMode ? "Simpan" : "Edit"}
        </Button>
      </Flex>

      <Flex align="center" mb={8} flexWrap="wrap" gap={4}>
        <Avatar
          size="xl"
          name={formData.nama}
          src={selectedFile ? URL.createObjectURL(selectedFile) : data.foto_url}
          mr={6}
          showBorder
          borderColor={borderColor}
        />
        <Box>
          <Heading size="md" color={textColorHeading}>
            {formData.nama}
          </Heading>
          <Text color="gray.500">{formData.email}</Text>
        </Box>
      </Flex>

      <Box bg="white" p={6} borderRadius="xl" boxShadow="md">
        <VStack divider={<StackDivider />} spacing={6} align="stretch">
          <Box>
            <Heading size="md" mb={4} color={textColorHeading}>
              Informasi Pribadi
            </Heading>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <InfoField
                label="Nama Lengkap"
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                editable={editMode}
                color={{ text: textColor, value: valueColor }}
              />
              <InfoField
                label="Email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                editable={false}
                color={{ text: textColor, value: valueColor }}
              />
              <InfoField
                label="NIP"
                name="nip"
                value={formData.nip}
                onChange={handleChange}
                editable={editMode}
                color={{ text: textColor, value: valueColor }}
              />
              <InfoField
                label="No HP"
                name="no_hp"
                value={formData.no_hp}
                onChange={handleChange}
                editable={editMode}
                color={{ text: textColor, value: valueColor }}
              />
              <InfoField
                label="Alamat"
                name="alamat"
                value={formData.alamat}
                onChange={handleChange}
                editable={editMode}
                type="textarea"
                color={{ text: textColor, value: valueColor }}
              />
              {editMode && (
                <Box>
                  <Text fontSize="sm" color={textColor} mb={1}>
                    Foto Profil
                  </Text>
                  <Input type="file" accept="image/*" onChange={handleFileChange} />
                </Box>
              )}
            </SimpleGrid>
          </Box>
        </VStack>
      </Box>
    </Box>
  );
}
