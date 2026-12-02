import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import SiteLayout from "./components/SiteLayout.jsx";
import Home from "./pages/Home.jsx";
const Blog = lazy(() => import("./pages/Blog.jsx"));
const Post = lazy(() => import("./pages/Post.jsx"));
const AdminLogin = lazy(() => import("./admin/Login.jsx"));
const AdminLayout = lazy(() => import("./admin/Layout.jsx"));
const Overview = lazy(() => import("./admin/Overview.jsx"));
const Events = lazy(() => import("./admin/Events.jsx"));
const Messages = lazy(() => import("./admin/Messages.jsx"));
const Posts = lazy(() => import("./admin/Posts.jsx"));
const PostEditor = lazy(() => import("./admin/PostEditor.jsx"));
const AdminProjects = lazy(() => import("./admin/Projects.jsx"));
const ProjectEditor = lazy(() => import("./admin/ProjectEditor.jsx"));

export default function App() {
  return (
    <Suspense fallback={<div className="route-loading" role="status">Loading page...</div>}>
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<Post />} />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Overview />} />
        <Route path="events" element={<Events />} />
        <Route path="messages" element={<Messages />} />
        <Route path="posts" element={<Posts />} />
        <Route path="posts/new" element={<PostEditor />} />
        <Route path="posts/:id" element={<PostEditor />} />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="projects/new" element={<ProjectEditor />} />
        <Route path="projects/:id" element={<ProjectEditor />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  );
}
