import AssignmentTurnedInRoundedIcon from "@mui/icons-material/AssignmentTurnedInRounded";
import { Box, Stack, Typography } from "@mui/material";
import type { DragEvent } from "react";
import { Task, TaskStatus } from "../../../lib/types";
import TaskBoardTaskCard from "./TaskBoardTaskCard";

type TaskBoardColumnProps = {
  label: string;
  status: TaskStatus;
  tasks: Task[];
  index: number;
  isDropTarget: boolean;
  dragTaskId: string | null;
  deletePending: boolean;
  onDragOver: (status: TaskStatus, event: DragEvent<HTMLDivElement>) => void;
  onDragLeave: (status: TaskStatus) => void;
  onDrop: (status: TaskStatus, event: DragEvent<HTMLDivElement>) => void;
  onTaskDragStart: (taskId: string) => void;
  onTaskDragEnd: () => void;
  onTaskStatusChange: (taskId: string, nextStatus: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
};

export default function TaskBoardColumn({
  label,
  status,
  tasks,
  index,
  isDropTarget,
  dragTaskId,
  deletePending,
  onDragOver,
  onDragLeave,
  onDrop,
  onTaskDragStart,
  onTaskDragEnd,
  onTaskStatusChange,
  onEditTask,
  onDeleteTask,
}: TaskBoardColumnProps) {
  return (
    <Box
      onDragOver={(event) => onDragOver(status, event)}
      onDragLeave={() => onDragLeave(status)}
      onDrop={(event) => onDrop(status, event)}
      sx={{
        flex: { xs: "0 0 280px", md: "1 1 0" },
        minWidth: { xs: 280, md: 0 },
        display: "flex",
        flexDirection: "column",
        borderRight: index < 2 ? "1px solid" : "none",
        borderColor: "divider",
        outline: isDropTarget ? "2px solid" : "none",
        outlineColor: isDropTarget ? "primary.main" : "transparent",
        outlineOffset: "-2px",
        transition: "outline-color 140ms ease",
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 1,
          px: 1.5,
          py: 1,
          flexShrink: 0,
          backgroundColor: "background.default",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Typography
          sx={{
            fontSize: "0.72rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "text.secondary",
          }}
        >
          {label}
        </Typography>
        <Box
          sx={{
            minWidth: 20,
            height: 20,
            borderRadius: "50%",
            backgroundColor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(255,255,255,0.1)"
                : "rgba(9,30,66,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography
            sx={{
              fontSize: "0.65rem",
              fontWeight: 700,
              color: "text.secondary",
            }}
          >
            {tasks.length}
          </Typography>
        </Box>
      </Stack>

      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          px: 1,
          py: 1,
        }}
      >
        <Stack spacing={0.75}>
          {tasks.length === 0 ? (
            <Box
              sx={{
                py: 5,
                textAlign: "center",
                color: "text.disabled",
              }}
            >
              <AssignmentTurnedInRoundedIcon
                sx={{ fontSize: 22, opacity: 0.3 }}
              />
              <Typography
                variant="caption"
                display="block"
                sx={{ mt: 0.5, color: "text.disabled" }}
              >
                No issues
              </Typography>
            </Box>
          ) : (
            tasks.map((task) => (
              <TaskBoardTaskCard
                key={task.id}
                task={task}
                dragTaskId={dragTaskId}
                deletePending={deletePending}
                onDragStart={onTaskDragStart}
                onDragEnd={onTaskDragEnd}
                onStatusChange={onTaskStatusChange}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))
          )}
        </Stack>
      </Box>
    </Box>
  );
}
