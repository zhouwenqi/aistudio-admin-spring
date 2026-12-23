import { Suspense } from "react";
import "./App.css";
import "nprogress/nprogress.css";
import { PageLoading } from "@adminui-dev/antd-layout";
import { RouterProvider } from "react-router";
import { AuthProvider } from "./auth/AuthContext";
import { routers } from "./routes";

function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<PageLoading />}>
        <RouterProvider router={routers} />
      </Suspense>
    </AuthProvider>
  );
}

export default App;
