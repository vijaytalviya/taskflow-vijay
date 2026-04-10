import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import { Box, Button, Stack, Typography } from "@mui/material";

type ProjectBoardHeaderProps = {
  projectName: string;
  onBack: () => void;
  onCreateTask: () => void;
};

export default function ProjectBoardHeader({
  projectName,
  onBack,
  onCreateTask,
}: ProjectBoardHeaderProps) {
  return (
    <Box
      sx={{
        flexShrink: 0,
        position: "sticky",
        top: 0,
        zIndex: 3,
        borderBottom: "1px solid",
        borderColor: "divider",
        backgroundColor: "background.paper",
        px: { xs: 2, md: 3 },
        py: 1.25,
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1}
      >
        <Stack spacing={0.5}>
          <Button
            size="small"
            startIcon={<ChevronLeftRoundedIcon />}
            sx={{ alignSelf: "flex-start", px: 0, minWidth: 0 }}
            onClick={onBack}
          >
            Projects
          </Button>
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, lineHeight: 1.2, color: "text.primary" }}
          >
            {projectName}{" "}
            <Box
              component="span"
              sx={{
                fontWeight: 400,
                color: "text.secondary",
                fontSize: "0.85rem",
              }}
            >
              Board
            </Box>
          </Typography>
        </Stack>
        <Button
          size="small"
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={onCreateTask}
        >
          Create
        </Button>
      </Stack>
    </Box>
  );
}
