import {
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";

type StateScreenProps = {
  title: string;
  description: string;
  loading?: boolean;
  actionLabel?: string;
  onAction?: () => void;
};

export default function StateScreen({
  title,
  description,
  loading,
  actionLabel,
  onAction,
}: StateScreenProps) {
  return (
    <Box
      sx={{
        minHeight: 280,
        borderRadius: 4,
        border: "1px dashed",
        borderColor: "divider",
        display: "grid",
        placeItems: "center",
        px: 3,
        textAlign: "center",
        backgroundColor: "background.paper",
      }}
    >
      <Stack spacing={2} alignItems="center" maxWidth={440}>
        {loading ? <CircularProgress /> : null}
        <Typography variant="h5">{title}</Typography>
        <Typography color="text.secondary">{description}</Typography>
        {actionLabel && onAction ? (
          <Button variant="contained" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
      </Stack>
    </Box>
  );
}
