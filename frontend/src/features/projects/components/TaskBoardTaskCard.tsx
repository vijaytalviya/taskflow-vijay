import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import {
  Avatar,
  Card,
  CardContent,
  Chip,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import { Task, TaskStatus } from "../../../lib/types";

type TaskBoardTaskCardProps = {
  task: Task;
  dragTaskId: string | null;
  deletePending: boolean;
  onDragStart: (taskId: string) => void;
  onDragEnd: () => void;
  onStatusChange: (taskId: string, nextStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export default function TaskBoardTaskCard({
  task,
  dragTaskId,
  deletePending,
  onDragStart,
  onDragEnd,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskBoardTaskCardProps) {
  return (
    <Card
      variant="outlined"
      draggable
      onDragStart={() => onDragStart(task.id)}
      onDragEnd={onDragEnd}
      sx={{
        borderRadius: "3px",
        border: "1px solid",
        borderColor: "divider",
        cursor: "grab",
        opacity: dragTaskId === task.id ? 0.45 : 1,
        boxShadow:
          dragTaskId === task.id ? "none" : "0 1px 2px rgba(9,30,66,0.1)",
        transition: "opacity 120ms ease, box-shadow 120ms ease",
        "&:hover": {
          boxShadow: "0 2px 8px rgba(9,30,66,0.18)",
          borderColor: "primary.main",
        },
      }}
    >
      <CardContent sx={{ p: "10px !important" }}>
        <Stack spacing={1}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 500,
              lineHeight: 1.4,
              color: "text.primary",
            }}
          >
            {task.title}
          </Typography>

          {task.description ? (
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {task.description}
            </Typography>
          ) : null}

          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Stack
              direction="row"
              spacing={0.5}
              flexWrap="wrap"
              alignItems="center"
            >
              <Chip
                size="small"
                label={task.priority}
                color={
                  task.priority === "high"
                    ? "secondary"
                    : task.priority === "medium"
                      ? "primary"
                      : "default"
                }
                sx={{
                  height: 18,
                  fontSize: "0.6rem",
                  borderRadius: "3px",
                }}
              />

              {task.due_date ? (
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: "0.6rem",
                    color: "text.secondary",
                    bgcolor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(255,255,255,0.07)"
                        : "rgba(9,30,66,0.06)",
                    px: 0.75,
                    py: 0.25,
                    borderRadius: "3px",
                  }}
                >
                  {new Date(task.due_date).toLocaleDateString()}
                </Typography>
              ) : null}
            </Stack>

            <Avatar
              title={task.assignee_name || "Unassigned"}
              sx={{
                width: 22,
                height: 22,
                fontSize: "0.62rem",
                fontWeight: 700,
                bgcolor: "primary.main",
                color: "primary.contrastText",
              }}
            >
              {(task.assignee_name || "?").slice(0, 1)}
            </Avatar>
          </Stack>

          <Stack
            direction="row"
            spacing={0.5}
            justifyContent="flex-end"
            alignItems="center"
          >
            <Select
              value={task.status}
              size="small"
              onChange={(event) =>
                onStatusChange(task.id, event.target.value as TaskStatus)
              }
              sx={{ fontSize: "0.7rem", height: 24 }}
            >
              <MenuItem value="todo">To do</MenuItem>
              <MenuItem value="in_progress">In progress</MenuItem>
              <MenuItem value="done">Done</MenuItem>
            </Select>
            <IconButton
              size="small"
              aria-label="Edit task"
              sx={{ p: 0.5 }}
              onClick={() => onEdit(task)}
            >
              <EditRoundedIcon sx={{ fontSize: "0.95rem" }} />
            </IconButton>
            <IconButton
              size="small"
              color="error"
              aria-label="Delete task"
              sx={{ p: 0.5 }}
              disabled={deletePending}
              onClick={() => onDelete(task)}
            >
              <DeleteOutlineRoundedIcon sx={{ fontSize: "0.95rem" }} />
            </IconButton>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
