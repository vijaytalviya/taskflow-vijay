import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import StateScreen from "./components/StateScreen";
import AppShell from "./components/AppShell";
import { useAuth } from "./features/auth/AuthProvider";

const AuthPage = lazy(() => import("./features/auth/AuthPage"));
const ProjectDetailPage = lazy(
  () => import("./features/projects/ProjectDetailPage"),
);
const ProjectsPage = lazy(() => import("./features/projects/ProjectsPage"));

function ProtectedLayout() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <AppShell />;
}

export default function App() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <StateScreen
        title="Loading session"
        description="Restoring your authenticated workspace."
        loading
      />
    );
  }

  return (
    <Suspense
      fallback={
        <StateScreen
          title="Loading page"
          description="Preparing your workspace."
          loading
        />
      }
    >
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/projects" replace /> : <AuthPage />
          }
        />
        <Route
          path="/"
          element={
            <Navigate to={isAuthenticated ? "/projects" : "/login"} replace />
          }
        />
        <Route element={<ProtectedLayout />}>
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
