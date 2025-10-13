import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/app/util/axiosInstance";

export interface Homework {
  _id: string;
  title: string;
  description: string;
  grade: number;
  class: number;
  authorId: string;
  authorName: string;
  isPublic: boolean;
  deadline: string | null;
  createdAt: string;
  comments: any[];
  content?: string;
}

interface HomeworkFilter {
    grade?: number | null;
    class?: number | null;
    enabled?: boolean;
}

const getHomework = async (filter: HomeworkFilter): Promise<Homework[]> => {
    const { grade, class: className } = filter;
    const params = new URLSearchParams();

    if (grade === 0 && className === 0) {
      params.append('isPublic', 'true'); // Special case for "all public"
    } else {
      if (grade) params.append('grade', grade.toString());
      if (className) params.append('class', className.toString());
    }

    const { data } = await axiosInstance.get(`/api/homework`, { params });
    return data;
};

const createHomework = async ({ title, description, grade, class: homeworkClass, isPublic, deadline }: {
    title: string;
    description: string;
    grade: number;
    class: number;
    isPublic: boolean;
    deadline: string | null;
}): Promise<any> => {
  const { data } = await axiosInstance.post("/api/homework", { title, description, grade, class: homeworkClass, isPublic, deadline });
  return data;
};

const updateHomework = async ({
    id, title, description, grade, class: homeworkClass, isPublic, deadline
}: {
    id: string;
    title: string;
    description: string;
    grade: number;
    class: number;
    isPublic: boolean;
    deadline: string | null;
}): Promise<any> => {
    const { data } = await axiosInstance.put(`/api/homework/${id}`, { title, description, grade, class: homeworkClass, isPublic, deadline });
    return data;
};

const deleteHomework = async (id: string): Promise<any> => {
  const { data } = await axiosInstance.delete(`/api/homework/${id}`);
  return data;
};

export const useGetHomeworkById = (id: string) => {
    return useQuery({
      queryKey: ['homework', id],
      queryFn: async () => {
        const response = await axiosInstance.get<Homework>(`/api/homework/${id}`);
        return response.data;
      },
      enabled: !!id, // id가 있을 때만 실행
    });
  };

export const useGetHomework = (filter: HomeworkFilter) => {
    return useQuery({
        queryKey: ['homework', filter.grade, filter.class],
        queryFn: () => getHomework(filter),
        enabled: filter.enabled !== false,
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
        mutationFn: async (id: string) => {
            const { data } = await axiosInstance.delete(`/api/homework/${id}`);
            return data;
        },
        onSuccess: () => {
            console.log('Homework deleted successfully, invalidating queries...');
            queryClient.invalidateQueries({ queryKey: ['homework'], refetchType: 'all' });
        },
        onError: (error) => {
            console.error('Error deleting homework:', error);
        },
    });
};

