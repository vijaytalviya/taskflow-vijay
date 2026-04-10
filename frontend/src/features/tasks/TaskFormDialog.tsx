import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from "@mui/material";
import Grid2 from "@mui/material/Grid2";
import { useEffect, useState } from "react";
import { ProjectMember, Task } from "../../lib/types";

type TaskFormValue = {
  title: string;
  description: string;
  priority: Task["priority"];
  status: Task["status"];
  assignee_id: string;
  due_date: string;
};

type TaskFormDialogProps = {
  open: boolean;
  members: ProjectMember[];
  task?: Task | null;
  pending?: boolean;
  error?: string | null;
  onClose: () => void;
  onSubmit: (value: TaskFormValue) => void;
};

const emptyValue: TaskFormValue = {
  title: "",
  description: "",
  priority: "medium",
  status: "todo",
  assignee_id: "",
  due_date: "",
};

export default function TaskFormDialog({
  open,
  members,
  task,
  pending,
  error,
  onClose,
  onSubmit,
}: TaskFormDialogProps) {
  const [value, setValue] = useState<TaskFormValue>(emptyValue);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) {
      return;
    }

    setValue(
      task
        ? {
            title: task.title,
            description: task.description ?? "",
            priority: task.priority,
            status: task.status,
            assignee_id: task.assignee_id ?? "",
            due_date: task.due_date ?? "",
          }
        : emptyValue,
    );
    setFieldErrors({});
  }, [open, task]);

  function validate() {
    const nextErrors: Record<string, string> = {};

    if (value.title.trim().length < 2) {
      nextErrors.title = "Title must be at least 2 characters.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: {
          borderRadius: 4,
          boxShadow: "0 24px 60px rgba(0,0,0,0.24)",
        },
      }}
    >
      <DialogTitle>{task ? "Edit task" : "Create task"}</DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2.5 }}>
        <Stack spacing={2.5}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TextField
            label="Title"
            value={value.title}
            onChange={(event) =>
              setValue((current) => ({ ...current, title: event.target.value }))
            }
            error={Boolean(fieldErrors.title)}
            helperText={fieldErrors.title}
            size="small"
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            label="Description"
            value={value.description}
            onChange={(event) =>
              setValue((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
            multiline
            minRows={4}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <Grid2 container spacing={2}>
            <Grid2 size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth size="small">
                <InputLabel id="priority-label">Priority</InputLabel>
                <Select
                  labelId="priority-label"
                  label="Priority"
                  value={value.priority}
                  onChange={(event) =>
                    setValue((current) => ({
                      ...current,
                      priority: event.target.value as Task["priority"],
                    }))
                  }
                >
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                </Select>
              </FormControl>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth size="small">
                <InputLabel id="status-label">Status</InputLabel>
                <Select
                  labelId="status-label"
                  label="Status"
                  value={value.status}
                  onChange={(event) =>
                    setValue((current) => ({
                      ...current,
                      status: event.target.value as Task["status"],
                    }))
                  }
                >
                  <MenuItem value="todo">To do</MenuItem>
                  <MenuItem value="in_progress">In progress</MenuItem>
                  <MenuItem value="done">Done</MenuItem>
                </Select>
              </FormControl>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth size="small">
                <InputLabel id="assignee-label">Assignee</InputLabel>
                <Select
                  labelId="assignee-label"
                  label="Assignee"
                  value={value.assignee_id}
                  onChange={(event) =>
                    setValue((current) => ({
                      ...current,
                      assignee_id: event.target.value,
                    }))
                  }
                >
                  <MenuItem value="">Unassigned</MenuItem>
                  {members.map((member) => (
                    <MenuItem key={member.id} value={member.id}>
                      {member.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid2>
            <Grid2 size={{ xs: 12, md: 6 }}>
              <TextField
                label="Due date"
                type="date"
                value={value.due_date}
                onChange={(event) =>
                  setValue((current) => ({
                    ...current,
                    due_date: event.target.value,
                  }))
                }
                InputLabelProps={{ shrink: true }}
                size="small"
                fullWidth
              />
            </Grid2>
          </Grid2>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          disabled={pending}
          onClick={() => {
            if (!validate()) {
              return;
            }

            onSubmit(value);
          }}
        >
          {task ? "Save" : "Create"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
