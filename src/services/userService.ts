import axiosInstance from "../api/axiosInstance";
import type { ApiResponse } from "../api/apiResponse";
import type { MayaApiResponse, VoiceResponse } from "../types/chat";

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginUser {
  profile_image: null;
  username: string;
  email: string;
  user_role?: string;
  id: number;
}

export interface RegistrationDetails {
  username: string;
  email: string;
  password: string;
  full_name: string;
  user_role: string;
}

export const loginUser = async (credentials: LoginCredentials): Promise<ApiResponse<LoginUser>> => {
  const response = await axiosInstance.post<ApiResponse<LoginUser>>("/users/login", credentials);
  return response.data;
};

export const registerUser = async (details: RegistrationDetails): Promise<ApiResponse<unknown>> => {
  const response = await axiosInstance.post<ApiResponse<unknown>>("/users/register", details);
  return response.data;
};

export const userChat = async (messages: any): Promise<MayaApiResponse> => {
  const response = await axiosInstance.post<MayaApiResponse>("/users/chat", messages );
  return response.data;
};

export const userImageChat = async (formData: FormData): Promise<MayaApiResponse> => {
  const response = await axiosInstance.post<MayaApiResponse>("/users/chat-image", formData );
  console.log("userImageChat response:", response.data);
  return response.data;
};

export const userVoiceChat = async (audioBlob: any): Promise<VoiceResponse> => {
  const response = await axiosInstance.post<VoiceResponse>("/users/voice", audioBlob);
  return response.data;
};