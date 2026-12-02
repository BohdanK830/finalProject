import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
})

export const formatToday = (): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};