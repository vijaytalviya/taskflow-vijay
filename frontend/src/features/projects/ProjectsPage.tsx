import AddRoundedIcon from "@mui/icons-material/AddRounded";
import FolderOpenRoundedIcon from "@mui/icons-material/FolderOpenRounded";
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Grid2 from "@mui/material/Grid2";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StateScreen from "../../components/StateScreen";
import { toApiError } from "../../lib/api";
import { useProjects } from "./hooks/useProjectsData";

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [projectForm, setProjectForm] = useState({ name: "", description: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const { projectsQuery, createProjectMutation } = useProjects();

  function validate() {
    const nextErrors: Record<string, string> = {};

    if (projectForm.name.trim().length < 2) {
      nextErrors.name = "Project name must be at least 2 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  if (projectsQuery.isLoading) {
    return (
      <StateScreen
        title="Loading projects"
        description="Fetching the projects you can access."
        loading
      />
    );
  }

  if (projectsQuery.isError) {
    return (
      <StateScreen
        title="Could not load projects"
        description="The request failed. Try again."
        actionLabel="Retry"
        onAction={() => projectsQuery.refetch()}
      />
    );
  }

  return (
    <Stack spacing={2} sx={{ flex: 1, minHeight: 0 }}>
      <Box
        sx={{
          borderBottom: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.paper",
          px: { xs: 2, md: 3 },
          py: 1.25,
          mx: { xs: -2, md: -3 },
          mt: { xs: -2, md: -3 },
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
        >
          <Box>
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", display: "block", mb: 0.25 }}
            >
              Workspace
            </Typography>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, lineHeight: 1.2, color: "text.primary" }}
            >
              Projects
            </Typography>
          </Box>
          <Button
            size="small"
            startIcon={<AddRoundedIcon />}
            variant="contained"
            onClick={() => setDialogOpen(true)}
          >
            Create
          </Button>
        </Stack>
      </Box>

      {projectsQuery.data && projectsQuery.data.length > 0 ? (
        <Grid2 container spacing={1.5}>
          {projectsQuery.data.map((project) => (
            <Grid2 key={project.id} size={{ xs: 12, md: 6, xl: 4 }}>
              <Card
                sx={{
                  height: "100%",
                  cursor: "pointer",
                  backgroundColor: "background.paper",
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: "3px",
                  boxShadow: "0 1px 2px rgba(9,30,66,0.08)",
                  transition:
                    "transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 4px 12px rgba(9,30,66,0.14)",
                    borderColor: "primary.main",
                  },
                }}
              >
                <ButtonBase
                  onClick={() => navigate(`/projects/${project.id}`)}
                  sx={{
                    width: "100%",
                    display: "block",
                    textAlign: "left",
                    borderRadius: "3px",
                  }}
                  aria-label={`Open project ${project.name}`}
                >
                  <CardContent sx={{ p: "14px !important" }}>
                    <Stack spacing={1.25}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <FolderOpenRoundedIcon
                          color="primary"
                          fontSize="small"
                        />
                        <Chip
                          size="small"
                          label={new Date(
                            project.created_at,
                          ).toLocaleDateString()}
                          sx={{ height: 20, fontSize: "0.68rem" }}
                        />
                      </Stack>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 700,
                          lineHeight: 1.3,
                          color: "text.primary",
                        }}
                      >
                        {project.name}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ lineHeight: 1.45 }}
                      >
                        {project.description ||
                          "No description yet. Add one when the project scope hardens."}
                      </Typography>
                    </Stack>
                  </CardContent>
                </ButtonBase>
              </Card>
            </Grid2>
          ))}
        </Grid2>
      ) : (
        <StateScreen
          title="No projects yet"
          description="Create a project to start tracking tasks, owners, and delivery dates."
          actionLabel="Create project"
          onAction={() => setDialogOpen(true)}
        />
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create project</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: 1 }}>
          {formError ? <Alert severity="error">{formError}</Alert> : null}
          <TextField
            label="Project name"
            value={projectForm.name}
            onChange={(event) =>
              setProjectForm((current) => ({
                ...current,
                name: event.target.value,
              }))
            }
            error={Boolean(errors.name)}
            helperText={errors.name}
            fullWidth
          />
          <TextField
            label="Description"
            value={projectForm.description}
            onChange={(event) =>
              setProjectForm((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
            multiline
            minRows={3}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={async () => {
              setFormError(null);
              if (!validate()) {
                return;
              }

              try {
                const project =
                  await createProjectMutation.mutateAsync(projectForm);
                setDialogOpen(false);
                setProjectForm({ name: "", description: "" });
                setErrors({});
                navigate(`/projects/${project.id}`);
              } catch (error) {
                const apiError = toApiError(error);
                setFormError(apiError.error);
                setErrors(apiError.fields ?? {});
              }
            }}
            disabled={createProjectMutation.isPending}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
