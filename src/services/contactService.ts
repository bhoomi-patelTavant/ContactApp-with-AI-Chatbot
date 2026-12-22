import axiosInstance from "../api/axiosInstance";
import type { ApiResponse } from "../api/apiResponse";
import type { Contact } from "../types/contact";

export const getContacts = async (): Promise<ApiResponse<Contact[]>> => {
  const response = await axiosInstance.get<ApiResponse<Contact[]>>("/contacts");
  return response.data;
};

export const createContact = async (contact: Contact): Promise<ApiResponse<Contact>> => {
  const response = await axiosInstance.post<ApiResponse<Contact>>("/contacts", contact);
  return response.data;
};

export const updateContact = async (
  contactId: number | undefined,
  contact: Contact
): Promise<ApiResponse<Contact>> => {
  const response = await axiosInstance.put<ApiResponse<Contact>>(`/contacts/${contactId}`, contact);
  return response.data;
};

export const deleteContact = async (contactId: number | undefined): Promise<ApiResponse<unknown>> => {
  const response = await axiosInstance.delete<ApiResponse<unknown>>(`/contacts/${contactId}`);
  return response.data;
};