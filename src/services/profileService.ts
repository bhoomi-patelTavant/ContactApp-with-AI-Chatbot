import axios from "axios";

const API_URL = "http://localhost:3008/api/v1/users";

export interface profileImage {
    "profile-image": string | null;
}

export const updateProfilePhoto = async (
    userId: number,
    file: File | string
): Promise<profileImage> => {

    const formData = new FormData();
    formData.append("profile-image", file);

    const response: any = await axios.patch<profileImage>(
        `${API_URL}/${userId}/profile-image`,
        formData
    );

    return response.data.data;
};