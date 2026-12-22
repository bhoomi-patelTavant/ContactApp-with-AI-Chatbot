
import React, { useEffect, useState, type FormEvent } from "react";
import {
    Box,
    Button,
    Avatar,
    IconButton,
    Alert,
} from "@mui/material";
import Typography from "@mui/material/Typography";
import {
    CloudUpload,
    Delete,
} from "@mui/icons-material";
import { updateProfilePhoto } from "../../services/profileService";
import { useRoleStore } from "../../store/store";
import { useTranslation } from "react-i18next";

interface UploadPhotoProps {
    userId: number | 0;
    imageName?: string | null | undefined;
}

const UploadPhoto: React.FC<UploadPhotoProps> = ({ userId, imageName }) => {
    const [preview, setPreview] = useState<string | null>(null);
    const [error, setError] = useState<string>("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [displayImage, setDisplayImage] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const setProfilePhoto = useRoleStore((state) => state.setProfilePhoto);
    const { t } = useTranslation();

    useEffect(() => {
        setDisplayImage(preview || `http://localhost:3008/uploads/profiles/${imageName}`);
    }, [preview, imageName, selectedFile]);

    const handleFileChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        setError("");

        // Validate image type
        if (!file.type.startsWith("image/")) {
            setError(t('profile.valid_image_formats'));
            event.target.value = "";
            return;
        }

        // Validate file size (5 MB)
        if (file.size > 5 * 1024 * 1024) {
            setError(t('profile.max_image_size'));
            event.target.value = "";
            return;
        }

        const imageUrl = URL.createObjectURL(file);
        setSelectedFile(file);
        setPreview(imageUrl);
        handleSubmit(file);
        event.target.value = "";
    };

    const handleSubmit = async (currentSelectedFile: File) => {

        if (!currentSelectedFile) return;
        setIsUploading(true);
        setError("");

        try {
            const response = await updateProfilePhoto(userId, currentSelectedFile);
            setProfilePhoto(response["profile-image"] || null);
            if (!response) {
                throw new Error(t('profile.upload_error'));
            }
            setSelectedFile(null);
            setSuccess(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : t('profile.upload_error'));
            setSuccess(false);
        } finally {
            setIsUploading(false);
        }
    };

    const handleRemove = async () => {

        setPreview(null);
        setError("");
        setDisplayImage("");
        try {
            const response = await updateProfilePhoto(userId, '');
            setProfilePhoto(response["profile-image"] || null);
            if (!response) {
                throw new Error(t('profile.upload_error'));
            }
            setSelectedFile(null);
            setPreview(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : t('profile.upload_error'));
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Box
            sx={{
                width: 350,
                p: 3,
                //border: "1px solid #ddd",
                //borderRadius: 2,
                textAlign: "center",
            }}
        >
            <Typography variant="h6" sx={{ mb: 2 }}>
                {t('profile.upload_profile_photo')}
            </Typography>

            <Avatar
                src={displayImage || undefined}
                sx={{
                    width: 120,
                    height: 120,
                    margin: "0 auto",
                    mb: 2,
                }}
            />

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", mb: 2 }}>
                <Button
                    variant="contained"
                    component="label"
                    startIcon={<CloudUpload />}
                    sx={{ marginLeft: 5 }}
                    disabled={isUploading}
                >
                    {isUploading
                        ? t('profile.uploading')
                        : t('profile.upload_photo')}

                    <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                </Button>

                <IconButton
                    color="error"
                    onClick={handleRemove}
                >
                    <Delete />
                </IconButton>
            </Box>


            <Typography
                variant="caption"
                sx={{ mb: 2, color: "text.secondary", display: "block" }}
            >
                {t('profile.supported_formats')}
            </Typography>
            {success && (
                <Alert severity="success" sx={{ mb: 2, minWidth: 350 }}>
                    {t('profile.upload_success')}
                </Alert>
            )}
        </Box>
    );
};

export default UploadPhoto;
