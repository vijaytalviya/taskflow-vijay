import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  createTask,
  deleteTask,
  fetchProject,
  toApiError,
  updateTask,
} from "../../../lib/api";
import { ProjectDetail, Task, TaskStatus } from "../../../lib/types";

type CreateTaskPayload = {
  title: string;
  description: string;
  priority: string;
  status: TaskStatus;
  assignee_id: string;
  due_date: string;
};

export function useProjectBoard(projectId: string) {
  const queryClient = useQueryClient();
  const [requestError, setRequestError] = useState<string | null>(null);

  const projectQuery = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => fetchProject(projectId),
    enabled: Boolean(projectId),
  });

  const createTaskMutation = useMutation({
    mutationFn: (payload: CreateTaskPayload) =>
      createTask(projectId, {
        title: payload.title,
        description: payload.description,
        priority: payload.priority,
        status: payload.status,
        assignee_id: payload.assignee_id || null,
        due_date: payload.due_date || null,
      }),
    onSuccess: (task) => {
      queryClient.setQueryData<ProjectDetail>(
        ["project", projectId],
        (current) =>
          current ? { ...current, tasks: [...current.tasks, task] } : current,
      );
      setRequestError(null);
    },
    onError: (error) => setRequestError(toApiError(error).error),
  });

  const updateTaskMutation = useMutation<
    Task,
    unknown,
    { taskId: string; payload: Partial<Task> },
    { previousProject?: ProjectDetail }
  >({
    mutationFn: ({ taskId, payload }) => updateTask(taskId, payload),
    onMutate: async ({ taskId, payload }) => {
      await queryClient.cancelQueries({ queryKey: ["project", projectId] });
      const previousProject = queryClient.getQueryData<ProjectDetail>([
        "project",
        projectId,
      ]);

      queryClient.setQueryData<ProjectDetail>(
        ["project", projectId],
        (current) =>
          current
            ? {
                ...current,
                tasks: current.tasks.map((task) =>
                  task.id === taskId
                    ? {
                        ...task,
                        ...payload,
                        updated_at: new Date().toISOString(),
                      }
                    : task,
                ),
              }
            : current,
      );

      return { previousProject };
    },
    onSuccess: (updatedTask) => {
      queryClient.setQueryData<ProjectDetail>(
        ["project", projectId],
        (current) =>
          current
            ? {
                ...current,
                tasks: current.tasks.map((task) =>
                  task.id === updatedTask.id
                    ? { ...task, ...updatedTask }
                    : task,
                ),
              }
            : current,
      );
      setRequestError(null);
    },
    onError: (error, _variables, context) => {
      if (context?.previousProject) {
        queryClient.setQueryData(
          ["project", projectId],
          context.previousProject,
        );
      }
      setRequestError(toApiError(error).error);
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: (_result, taskId) => {
      queryClient.setQueryData<ProjectDetail>(
        ["project", projectId],
        (current) =>
          current
            ? {
                ...current,
                tasks: current.tasks.filter((task) => task.id !== taskId),
              }
            : current,
      );
      setRequestError(null);
    },
    onError: (error) => {
      setRequestError(toApiError(error).error);
    },
  });

  return {
    projectQuery,
    createTaskMutation,
    updateTaskMutation,
    deleteTaskMutation,
    requestError,
    setRequestError,
  };
}
