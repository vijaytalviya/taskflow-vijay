import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createProject, fetchProjects } from "../../../lib/api";
import { Project } from "../../../lib/types";

export function useProjects() {
  const queryClient = useQueryClient();

  const projectsQuery = useQuery({
    queryKey: ["projects"],
    queryFn: fetchProjects,
  });

  const createProjectMutation = useMutation<
    Project,
    unknown,
    { name: string; description: string }
  >({
    mutationFn: createProject,
    onSuccess: (project) => {
      queryClient.setQueryData<Project[]>(
        ["projects"],
        (currentProjects = []) => [project, ...currentProjects],
      );
    },
  });

  return {
    projectsQuery,
    createProjectMutation,
  };
}
