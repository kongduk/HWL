import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/app/util/axiosInstance";

interface ProfileData {
  grade: number;
  class: number;
}

const initProfile = async (data: ProfileData) => {
  const response = await axiosInstance.post("/api/user/init", data);
  return response.data;
};

export const useInitProfile = () => {
  return useMutation({ 
    mutationFn: initProfile,
    onSuccess: () => {
        // On success, reload the page to refetch the session and show the dashboard
        window.location.reload();
    },
    onError: (error) => {
        console.error("Profile initialization failed:", error);
        alert("프로필 업데이트에 실패했습니다. 입력값을 확인해주세요.");
    }
   });
};
