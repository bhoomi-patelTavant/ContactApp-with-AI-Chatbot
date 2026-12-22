import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
    Avatar,
    Box,
    Button,
    Chip,
    Container,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { useRoleStore } from "../store/store";
import UploadPhoto from "../components/uploadPhoto/UploadPhoto";

function Profile() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const userDetails = useRoleStore((state) => state.userDetails);
    const profileImage = useRoleStore((state) => state.profilePhoto)

    const profileRows = [
        { name: t("profile.username_label"), value: userDetails.username || "-" },
        { name: t("profile.email_label"), value: userDetails.email || "-" },
        { name: t("profile.role_label"), value: userDetails.userRole || "-" },
    ];

    return (
        <Container maxWidth="lg" sx={{ py: 4 }} className="main-content">
            <Stack spacing={3}>
                <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
                    <Button
                        variant="outlined"
                        startIcon={<ArrowBackRoundedIcon />}
                        onClick={() => navigate("/contacts")}
                        sx={{ borderRadius: 2 }}
                    >
                        {t("profile.back_button")}
                    </Button>
                </Box>

                <Paper elevation={0} sx={{ width: "100%", borderRadius: 3, border: "1px solid #e8eef7", overflow: "hidden" }}>
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            paddingBottom: 2,
                            paddingTop: 2
                        }}
                    >
                        <UploadPhoto userId={userDetails.userId || 0} imageName={profileImage} />
                    </Box>

                    <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 0 }}>
                        <Table>
                            <TableBody>
                                {profileRows.map((row) => (
                                    <TableRow key={row.name} hover>
                                        <TableCell sx={{ fontWeight: 600, color: "#223750" }}>{row.name}</TableCell>
                                        <TableCell sx={{ color: "#4b5563", wordBreak: "break-word" }}>{row.value}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            </Stack>
        </Container >
    );
}

export default Profile;
