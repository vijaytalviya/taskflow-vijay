import {
  Avatar,
  Box,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Tooltip,
} from "@mui/material";
import { ProjectMember } from "../../../lib/types";

type ProjectBoardFiltersProps = {
  statusFilter: string;
  assigneeFilter: string;
  members: ProjectMember[];
  onStatusChange: (value: string) => void;
  onAssigneeChange: (value: string) => void;
};

export default function ProjectBoardFilters({
  statusFilter,
  assigneeFilter,
  members,
  onStatusChange,
  onAssigneeChange,
}: ProjectBoardFiltersProps) {
  return (
    <Box
      sx={{
        flexShrink: 0,
        position: "sticky",
        top: 0,
        zIndex: 2,
        borderBottom: "1px solid",
        borderColor: "divider",
        backgroundColor: "background.default",
        px: { xs: 2, md: 3 },
        py: 1,
      }}
    >
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        alignItems={{ xs: "stretch", md: "center" }}
        justifyContent="space-between"
      >
        <Stack
          direction="row"
          spacing={1}
          flexWrap="wrap"
          alignItems="center"
          sx={{ width: { xs: "100%", md: "auto" } }}
        >
          <Select
            value={statusFilter}
            onChange={(event) => onStatusChange(event.target.value)}
            size="small"
            sx={{
              minWidth: 130,
              flex: { xs: 1, sm: "none" },
              fontSize: "0.82rem",
            }}
          >
            <MenuItem value="all">All statuses</MenuItem>
            <MenuItem value="todo">To do</MenuItem>
            <MenuItem value="in_progress">In progress</MenuItem>
            <MenuItem value="done">Done</MenuItem>
          </Select>
          <Select
            value={assigneeFilter}
            onChange={(event) => onAssigneeChange(event.target.value)}
            size="small"
            sx={{
              minWidth: 160,
              flex: { xs: 1, sm: "none" },
              fontSize: "0.82rem",
            }}
          >
            <MenuItem value="all">All assignees</MenuItem>
            {members.map((member) => (
              <MenuItem key={member.id} value={member.id}>
                {member.name}
              </MenuItem>
            ))}
          </Select>
        </Stack>

        <Stack direction="row" spacing={0.5} flexWrap="wrap">
          {members.map((member) => (
            <Tooltip key={member.id} title={member.name}>
              <IconButton
                size="small"
                aria-label={`Filter tasks for ${member.name}`}
                aria-pressed={assigneeFilter === member.id}
                onClick={() =>
                  onAssigneeChange(
                    assigneeFilter === member.id ? "all" : member.id,
                  )
                }
                sx={{
                  p: 0,
                  borderRadius: "50%",
                  bgcolor:
                    assigneeFilter === member.id
                      ? "action.selected"
                      : "transparent",
                }}
              >
                <Avatar
                  title={member.name}
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    cursor: "pointer",
                    outline:
                      assigneeFilter === member.id ? "3px solid" : "none",
                    outlineColor:
                      assigneeFilter === member.id
                        ? "primary.dark"
                        : "transparent",
                    boxShadow:
                      assigneeFilter === member.id
                        ? (theme) =>
                            theme.palette.mode === "dark"
                              ? "0 0 0 2px rgba(255,255,255,0.18)"
                              : "0 0 0 2px rgba(0,82,204,0.25)"
                        : "none",
                  }}
                >
                  {member.name.slice(0, 1)}
                </Avatar>
              </IconButton>
            </Tooltip>
          ))}
        </Stack>
      </Stack>
    </Box>
  );
}
