import { Alert, Box, Stack } from "@mui/material";
import { useCallback, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import StateScreen from "../../components/StateScreen";
import { Task, TaskStatus } from "../../lib/types";
import { useProjectBoard } from "./hooks/useProjectBoardData";
import ProjectBoardFilters from "./components/ProjectBoardFilters";
import ProjectBoardHeader from "./components/ProjectBoardHeader";
import TaskBoardColumn from "./components/TaskBoardColumn";
import TaskFormDialog from "../tasks/TaskFormDialog";

const columns: Array<{ key: TaskStatus; label: string }> = [
  { key: "todo", label: "To do" },
  { key: "in_progress", label: "In progress" },
  { key: "done", label: "Done" },
];

export default function ProjectDetailPage() {
  const navigate = useNavigate();
  const { projectId = "" } = useParams();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);
  const [activeDropStatus, setActiveDropStatus] = useState<TaskStatus | null>(
    null,
  );

  const {
    projectQuery,
    createTaskMutation,
    updateTaskMutation,
    deleteTaskMutation,
    requestError,
    setRequestError,
  } = useProjectBoard(projectId);

  const filteredTasks = useMemo(
    () =>
      (projectQuery.data?.tasks ?? []).filter((task) => {
        const matchesStatus =
          statusFilter === "all" || task.status === statusFilter;
        const matchesAssignee =
          assigneeFilter === "all" || task.assignee_id === assigneeFilter;
        return matchesStatus && matchesAssignee;
      }),
    [projectQuery.data?.tasks, statusFilter, assigneeFilter],
  );

  const handleDropToStatus = useCallback(
    (nextStatus: TaskStatus) => {
      if (!dragTaskId || !projectQuery.data) {
        setActiveDropStatus(null);
        return;
      }

      const draggedTask = projectQuery.data.tasks.find(
        (task) => task.id === dragTaskId,
      );

      setDragTaskId(null);
      setActiveDropStatus(null);

      if (!draggedTask || draggedTask.status === nextStatus) {
        return;
      }

      updateTaskMutation.mutate({
        taskId: draggedTask.id,
        payload: { status: nextStatus },
      });
    },
    [dragTaskId, projectQuery.data, updateTaskMutation],
  );

  const handleColumnDragOver = useCallback(
    (status: TaskStatus, event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setActiveDropStatus(status);
    },
    [],
  );

  const handleColumnDragLeave = useCallback((status: TaskStatus) => {
    setActiveDropStatus((current) => (current === status ? null : current));
  }, []);

  const handleColumnDrop = useCallback(
    (status: TaskStatus, event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      handleDropToStatus(status);
    },
    [handleDropToStatus],
  );

  const handleTaskDragEnd = useCallback(() => {
    setDragTaskId(null);
    setActiveDropStatus(null);
  }, []);

  const handleTaskStatusChange = useCallback(
    (taskId: string, status: TaskStatus) => {
      updateTaskMutation.mutate({ taskId, payload: { status } });
    },
    [updateTaskMutation],
  );

  const handleEditTask = useCallback(
    (task: Task) => {
      setSelectedTask(task);
      setRequestError(null);
      setDialogOpen(true);
    },
    [setRequestError],
  );

  const handleDeleteTask = useCallback(
    (task: Task) => {
      const confirmed = window.confirm(
        "Delete this task? This action cannot be undone.",
      );

      if (!confirmed) {
        return;
      }

      setRequestError(null);
      deleteTaskMutation.mutate(task.id);
    },
    [deleteTaskMutation, setRequestError],
  );

  if (projectQuery.isLoading) {
    return (
      <StateScreen
        title="Loading project"
        description="Fetching tasks, members, and project details."
        loading
      />
    );
  }

  if (projectQuery.isError || !projectQuery.data) {
    return (
      <StateScreen
        title="Project unavailable"
        description="The project could not be loaded or no longer exists."
        actionLabel="Back to projects"
        onAction={() => navigate("/projects")}
      />
    );
  }

  return (
    <Stack
      spacing={0}
      sx={{ flex: 1, height: "100%", overflow: "hidden", minHeight: 0 }}
    >
      <ProjectBoardHeader
        projectName={projectQuery.data.name}
        onBack={() => navigate("/projects")}
        onCreateTask={() => {
          setSelectedTask(null);
          setRequestError(null);
          setDialogOpen(true);
        }}
      />

      <ProjectBoardFilters
        statusFilter={statusFilter}
        assigneeFilter={assigneeFilter}
        members={projectQuery.data.members}
        onStatusChange={setStatusFilter}
        onAssigneeChange={setAssigneeFilter}
      />

      {requestError ? (
        <Alert severity="error" sx={{ flexShrink: 0 }}>
          {requestError}
        </Alert>
      ) : null}

      <Box
        sx={{
          flex: 1,
          display: "flex",
          gap: 0,
          overflowX: { xs: "auto", md: "hidden" },
          overflowY: "hidden",
          minHeight: 0,
          backgroundColor: "background.default",
        }}
      >
        {columns.map((column, idx) => {
          const columnTasks = filteredTasks.filter(
            (task) => task.status === column.key,
          );
          const isDropTarget = activeDropStatus === column.key;

          return (
            <TaskBoardColumn
              key={column.key}
              label={column.label}
              status={column.key}
              tasks={columnTasks}
              index={idx}
              isDropTarget={isDropTarget}
              dragTaskId={dragTaskId}
              deletePending={deleteTaskMutation.isPending}
              onDragOver={handleColumnDragOver}
              onDragLeave={handleColumnDragLeave}
              onDrop={handleColumnDrop}
              onTaskDragStart={setDragTaskId}
              onTaskDragEnd={handleTaskDragEnd}
              onTaskStatusChange={handleTaskStatusChange}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
            />
          );
        })}
      </Box>

      <TaskFormDialog
        open={dialogOpen}
        members={projectQuery.data.members}
        task={selectedTask}
        pending={createTaskMutation.isPending || updateTaskMutation.isPending}
        error={requestError}
        onClose={() => {
          setDialogOpen(false);
          setSelectedTask(null);
        }}
        onSubmit={(value) => {
          if (selectedTask) {
            updateTaskMutation.mutate(
              {
                taskId: selectedTask.id,
                payload: {
                  title: value.title,
                  description: value.description,
                  priority: value.priority,
                  status: value.status,
                  assignee_id: value.assignee_id || null,
                  due_date: value.due_date || null,
                },
              },
              {
                onSuccess: () => {
                  setDialogOpen(false);
                  setSelectedTask(null);
                  setRequestError(null);
                },
              },
            );
            return;
          }

          createTaskMutation.mutate(value, {
            onSuccess: () => {
              setDialogOpen(false);
              setSelectedTask(null);
              setRequestError(null);
            },
          });
        }}
      />
    </Stack>
  );
}
