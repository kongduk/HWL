import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/util/axiosInstance";

// Types
interface Homework {
  _id: string;
  content: string;
  authorId: string;
  authorName: string;
  grade: number;
  class: number;
  createdAt: string;
}

interface HomeworkFilter {
    grade?: number | null;
    class?: number | null;
}

// API Functions
const getHomework = async (filter: HomeworkFilter): Promise<Homework[]> => {
    const { grade, class: className } = filter;
    const params = new URLSearchParams();
    if (grade) params.append('grade', grade.toString());
    if (className) params.append('class', className.toString());

    const { data } = await axiosInstance.get(`/api/homework`, { params });
    return data;
};

const createHomework = async (content: string): Promise<any> => {
  const { data } = await axiosInstance.post("/api/homework", { content });
  return data;
};

const updateHomework = async ({ id, content }: { id: string, content: string }): Promise<any> => {
    const { data } = await axiosInstance.put(`/api/homework/${id}`, { content });
    return data;
};

const deleteHomework = async (id: string): Promise<any> => {
  const { data } = await axiosInstance.delete(`/api/homework/${id}`);
  return data;
};

// React Query Hooks
export const useGetHomework = (filter: HomeworkFilter) => {
    return useQuery({
        queryKey: ['homework', filter.grade, filter.class],
        queryFn: () => getHomework(filter),
    });
};

export const useCreateHomework = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createHomework,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['homework'] });
        },
    });
};

export const useUpdateHomework = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateHomework,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['homework'] });
        },
    });
};

export const useDeleteHomework = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteHomework,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['homework'] });
        },
    });
};

